// Generator of chunk `input` (ferrum-view), part 2: the fixtures of docs/parity/ferrum-view/fixtures/input.jsonl for
// the behaviors of input.ts lines 336 to 870 (mouse selection, clipboard, drag and drop; the card
// docs/parity/ferrum-view/cards/spec-auditor.md "input (b), part 2"). It appends after gen-1.ts's F0001..F0194 with
// ids from F0195 on, and gen-3.ts appends after it.
// Run from the repository root (oracle/cm6/order.json names it; tools/spec_check.py runs it in a scratch copy):
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-2.ts
// Each fixture is a program of interp.ts (its header documents every op), run in the page of tools/cm6/browser.ts
// (linux unless the input says mac), each program in a fresh document and realm (so lastLinewiseCopy, a module
// variable, starts null in each). The inputs are those the (a) run's page probes reached (probe-page-mouse.ts and
// probe-page-clipboard.ts under docs/parity/ferrum-view/oracle/cm6/input/), written as programs:
// - mouse presses, moves and releases are trusted (input.mouse) at points of the page that are data of the input:
//   this generator takes them from cm6's own coordinates (view.mousePoint, view.scrollerRect, page.rect) in a run of
//   the same document that it does not record (`measure`). A trusted press inside a selection followed by a move of
//   4 px or more starts the browser's native drag (dragstart, then no mousemove and no mouseup), so the cases that
//   need cm6's 10 px threshold or a move inside a possible drag send untrusted MouseEvents (event.fire, mousedown on
//   the element under the point, mousemove and mouseup on the document), as the probe did;
// - drag, drop and clipboard events (no op of the page sends them) are untrusted DragEvents and ClipboardEvents
//   carrying a constructed DataTransfer (event.fire with clip.data or clip.files); a wheel event is an untrusted
//   WheelEvent (part 1 found the trusted wheel unreliable); touches are trusted (input.touch).
// The effect of `effectAllowed` is not observable on a constructed DataTransfer (Chrome keeps "none" outside a real
// drag): case C.nativeDrag.steps shows the real drag the browser runs instead (page.watchTransfer).
// State the browser keeps across pages is kept out of the outputs: a middle-button press on linux pastes the browser's
// primary selection, whatever text any earlier program selected, so case C.buttons prevents that paste before cm6
// sees it.
//
// Seed: 20261224 (rng of @harness/lib). Count: 316 fixtures, F0195 to F0510. Cases: the fixed cases of sections C (the gesture), CS (auto-scroll),
// E (eventBelongsToEditor), O (observers and keydown), P (paste), K (copy and cut), D (drag and drop), and 12
// seeded cases (section RS): double clicks, triple clicks and drags at random positions of random documents of
// ASCII words, astral letters, CJK, combining marks and Hebrew.
// Variants: the cases whose output holds positions run on the ASCII document and on variant "astral-crlf": the first
// character replaced by U+1D400 (two UTF-16 units) and every "\n" written "\r\n"; every position the case names at
// or after 1 moves one unit right, so it names the same character.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an empty paste (no data) at a range and at a cursor, an empty filtered paste, drop and copy, a drop
//     with no DataTransfer, an empty "Text", a drop of files whose texts are all binary, an empty line copied
//     line-wise, a click on an empty line (double and triple), a press with no style for buttons 1 and 2;
//   single element: one range, one file, one cursor; many: three ranges removed from or added to, two and three
//     files, three style functions and two filters in facet order, cursors on one line (each line once);
//   equal and duplicate elements: the same click twice (no transaction), a move to the same point again, a press
//     equal to the selection on an unfocused view (dispatched), cursors on one line in a line-wise copy and paste;
//   adjacent, overlapping, nested: a widget touching the selection, a range removed at its end, a drop into the
//     dragged range itself, a double click whose word overlaps the start word, ranges merged by addRange;
//   unsorted input: backward drags, an inverted start range, a backward main range dragged;
//   boundaries: 0, 1999, 2000 and 2001 ms after a touch, a move of 9 and 10 px (untrusted), the 6 px edge band and
//     one px outside it, the window's edge and points past it, a point at a line's end and below the last line, the
//     last line without a break (triple click, line-wise cut), the document's start and end;
//   consumer and extreme values: basic-setup has no option here; clickAddsSelectionRange and dragMovesSelection with
//     their defaults on linux and mac, a style returning a position past the document's end (the throw), a 60-line
//     document in a 200 px scroller, lineNumbers() as a covered margin;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: variant "astral-crlf" for every positional case, CJK,
//     a combining mark, Hebrew in C.detailText and RS, pasted "\r\n", lone "\r" and U+2028 (not a line break: one
//     line), dropped and pasted astral text, the line separator "\r\n";
//   100 times the typical size: the 60-line scroller and a 3000-line document for the auto-scroll's window case.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const SEED = 20261224
const R = rng(SEED)
const FIRST_ID = 195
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
const rec = (o: any) => op("record", {of: o})
const dispatch = (...specs: any[]) => op("view.dispatch", {view: V, specs})
const set = (field: string, value: any) => op("input.set", {view: V, field, value})
const read = (fields: string[]) => op("input.read", {view: V, fields})
const gesture = (fields: string[] = ["dragging"]) => op("gesture.read", {view: V, fields})
const selFull = () => op("view.selectionFull", {view: V})
const trLog = (show = ["sel", "userEvent", "scroll"], log = "log") => op("ext.trLog", {log: $(log), show})
const watch = (type: string) => op("page.watchDefault", {type})
const multi = () => op("ext.allowMultiple")
const sel = (ranges: number[][], main = 0) => op("selection.make", {ranges, main})
const ALT = 1, CTRL = 2, META = 4, SHIFT = 8
type Pt = {x: number, y: number}
const press = (pt: Pt, more: any = {}) => op("input.mouse", {type: "mousePressed", x: pt.x, y: pt.y, clickCount: 1, ...more})
const moveTo = (pt: Pt, more: any = {}) => op("input.mouse", {type: "mouseMoved", x: pt.x, y: pt.y, ...more})
const release = (pt: Pt, more: any = {}) => op("input.mouse", {type: "mouseReleased", x: pt.x, y: pt.y, clickCount: 1, ...more})
/** A click: press and release at one point with the same click count and modifiers. */
const click = (pt: Pt, more: any = {}) => [press(pt, more), release(pt, more)]
// untrusted mouse events at a point cm6 computes in the program (view.mousePoint), as the (a) run's probe sent them
const mpt = (pos: number, dx = 0, side = 1) => op("view.mousePoint", {view: V, pos, side, dx})
const sdown = (at: any, init: any = {}) => op("event.fire", {view: V, type: "mousedown", class: "MouseEvent", target: "underPoint", at,
  init: {bubbles: true, cancelable: true, button: 0, buttons: 1, detail: 1, ...init}})
const smove = (at: any, init: any = {}) => op("event.fire", {view: V, type: "mousemove", class: "MouseEvent", target: "document", at,
  init: {bubbles: true, cancelable: true, button: 0, buttons: 1, detail: 1, ...init}})
const sup = (at: any, init: any = {}) => op("event.fire", {view: V, type: "mouseup", class: "MouseEvent", target: "document", at,
  init: {bubbles: true, cancelable: true, button: 0, buttons: 0, detail: 1, ...init}})
// clipboard and drag events
const clipEv = (type: string, data?: any) => op("event.fire", {view: V, type, class: "ClipboardEvent",
  init: rec({bubbles: true, cancelable: true, ...(data ? {clipboardData: data} : {})})})
const dragEv = (type: string, data?: any, at?: any, more: any = {}, target?: any) => op("event.fire", {view: V, type, class: "DragEvent",
  init: rec({bubbles: true, cancelable: true, ...(data ? {dataTransfer: data} : {}), ...more}), ...(at ? {at} : {}), ...(target ? {target} : {})})
const dt = (data: Record<string, string> = {}) => op("clip.data", {data})
const dropAt = (pos: number) => op("view.pointAt", {view: V, pos, dx: 1})

/** A variant of a case's document: its text and where a position of the ASCII document lands in it. */
type Variant = {name: string, doc: (d: string) => string, p: (n: number) => number}
const ASCII: Variant = {name: "ascii", doc: d => d, p: n => n}
const ASTRAL: Variant = {name: "astral-crlf", doc: d => "\u{1D400}" + d.slice(1).replace(/\n/g, "\r\n"), p: n => n >= 1 ? n + 1 : n}
const VARIANTS = [ASCII, ASTRAL]

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engine = await b.stamp("linux"), engineMac = await b.stamp("mac")
  const write = fixtureWriter(FIXTURES, false)
  let n = FIRST_ID - 1
  const B = (...xs: string[]) => xs.map(x => "view." + x)
  /** One fixture: a program of `steps` and the `out` template. */
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    for (const x of behaviors) if (!ITEM[x]) throw new Error("unknown behavior " + x)
    const input = {steps, out, case: name, ...extra, engine: extra.platform == "mac" ? engineMac : engine}
    write(ITEM[behaviors[0]], behaviors, input, b.run(input), "F" + String(++n).padStart(4, "0"))
  }
  const mount = (doc: string, extensions: any[] = [], selection?: any) =>
    [L(), st("v", op("view.create", {doc, extensions: [trLog(), ...extensions], ...(selection !== undefined ? {selection} : {})})), adv(100)]
  const mountDoc = (doc: string, extensions: any[] = [], selection?: any) =>
    [L(), st("v", op("view.create", {doc, extensions: [trLog(["sel", "userEvent", "scroll", "doc"]), ...extensions], ...(selection !== undefined ? {selection} : {})})), adv(100)]
  /** Focus the view and let the DOM selection be drawn and read (the copy handler needs it inside the content). */
  const focus = () => [op("view.focus", {view: V}), adv(20), idle(), op("view.observerFlush", {view: V})]
  /** Points of the page, from a run of the same document and extensions that is not recorded. */
  const measure = async (doc: string, extensions: any[], reqs: any[], platform?: string): Promise<any[]> => {
    const of = reqs.map(q => "pos" in q ? op("view.mousePoint", {view: V, pos: q.pos, side: q.side ?? 1, dx: q.dx ?? 0, dy: q.dy ?? 0})
      : "rect" in q ? op("page.rect", {selector: q.rect}) : "scroller" in q ? op("view.scrollerRect", {view: V})
      : "gutter" in q ? op("view.gutterRight", {view: V}) : "coords" in q ? op("view.coords", {view: V, pos: q.coords, side: q.side ?? 1})
      : "size" in q ? op("page.size") : (() => { throw new Error("measure " + JSON.stringify(q)) })())
    const r: any = await b.run({steps: [st("v", op("view.create", {doc, extensions})), adv(100), st("r", op("list", {of}))], out: {r: $("r")}, ...(platform ? {platform} : {})})
    if (!r.ok) throw new Error("measure: " + JSON.stringify(r))
    return r.ok.r.map((x: any) => x && typeof x == "object" && "clientX" in x ? {x: x.clientX, y: x.clientY} : x)
  }

  const D = "hello world\nsecond line\nthird"

  // ===== C. the gesture: handlers.mousedown, MouseSelection, basicMouseSelection, rangeForClick (input.ts:376-708)
  for (const vr of VARIANTS) {
    const p = vr.p, doc = vr.doc(D), extra = {variant: vr.name}
    {
      const [a, b3, b4] = await measure(doc, [], [{pos: p(2)}, {pos: p(3), side: -1}, {pos: p(4)}])
      F(B("handlers.mousedown.B3", "handlers.mousedown.B5", "handlers.mousedown.B6", "MouseSelection.start.B1", "MouseSelection.up.B2",
        "MouseSelection.destroy.B1", "basicMouseSelection.B1", "basicMouseSelection.B7", "rangeForClick.B1", "getClickType.B1", "MouseSelection.select.B1",
        "MouseSelectionStyle.B1", "MouseSelectionStyle.get.B1", "MouseSelection.constructor.B2"), "C.click",
        [...mount(doc), st("dd", watch("mousedown")), st("du", watch("mouseup")), st("f0", op("view.hasFocus", {view: V})),
         press(a), st("g", gesture(["dragging", "extend", "multiple", "mustSelect"])), st("f1", op("view.hasFocus", {view: V})), st("o", read(["lastSelectionOrigin"])),
         st("t1", copy()), release(a), st("g2", gesture()), mark("-- the right quarter of the character before 4"),
         ...click(b3), mark("-- the same point again"), ...click(b3), mark("-- position 4 from the other side"), ...click(b4)],
        {focusedBefore: $("f0"), gesture: $("g"), focusedAfter: $("f1"), origin: $("o"), atPress: $("t1"), gestureAfterUp: $("g2"),
         log: $("log"), mousedownPrevented: $("dd"), mouseupPrevented: $("du")}, extra)
      F(B("MouseSelection.select.B1", "handlers.mousedown.B5"), "C.mustSelect",
        [...mount(doc, [], sel([[p(2), p(2), 1]])), st("f0", op("view.hasFocus", {view: V})), ...click(a)], {focusedBefore: $("f0"), log: $("log")}, extra)
    }
    {
      const [a, m8, m14] = await measure(doc, [], [{pos: p(2)}, {pos: p(8)}, {pos: p(14)}])
      F(B("basicMouseSelection.B3", "MouseSelection.move.B2", "MouseSelection.select.B1", "MouseSelection.up.B2"), "C.drag.forward",
        [...mount(doc), press(a), mark("-- move to 8"), moveTo(m8), mark("-- the same point again"), moveTo(m8), mark("-- line 2"), moveTo(m14),
         mark("-- release"), release(m14), st("g", gesture())], {log: $("log"), gestureAfterUp: $("g")}, extra)
      F(B("basicMouseSelection.B3"), "C.drag.backward", [...mount(doc), press(m8), mark("-- move to 2"), moveTo(a), release(a)], {log: $("log")}, extra)
      const [m3] = await measure(doc, [], [{pos: p(3)}])
      F(B("basicMouseSelection.B3", "rangeForClick.B2"), "C.drag.word",
        [...mount(doc), press(a, {clickCount: 2}), mark("-- to line 2"), moveTo(m14, {clickCount: 2}), mark("-- inside the start word"), moveTo(m3, {clickCount: 2}),
         mark("-- back to the start"), moveTo(a, {clickCount: 2}), release(a, {clickCount: 2})], {log: $("log")}, extra)
      F(B("basicMouseSelection.B3", "rangeForClick.B3"), "C.drag.line",
        [...mount(doc), press(a, {clickCount: 3}), mark("-- to line 2"), moveTo(m14, {clickCount: 3}), release(m14, {clickCount: 3})], {log: $("log")}, extra)
    }
    {
      const g = vr.doc("abcdefghij\nabcdefghij\nabcdefghij")
      const [a, m8] = await measure(g, [], [{pos: p(2)}, {pos: p(8)}])
      F(B("basicMouseSelection.B3"), "C.drag.goalColumn",
        [...mount(g), press(a), moveTo(m8), release(m8), st("s", selFull()), st("down", op("view.moveVertically", {view: V, forward: true}))],
        {log: $("log"), selection: $("s"), moveDown: $("down")}, extra)
    }
    // shift extends the main range of the start selection
    for (const [name, ranges, main, pos, mods, cc] of [
      ["cursorForward", [[3, 3]], 0, 9, SHIFT, 1], ["cursorBackward", [[9, 9]], 0, 3, SHIFT, 1], ["rangeHeadSide", [[3, 6]], 0, 9, SHIFT, 1],
      ["invertedRange", [[6, 3]], 0, 9, SHIFT, 1], ["word", [[1, 1]], 0, 8, SHIFT, 2], ["wordAroundAnchor", [[8, 8]], 0, 7, SHIFT, 2],
      ["multiRangeMain", [[1, 1], [14, 14]], 0, 9, SHIFT, 1], ["shiftCtrlMeta", [[3, 3]], 0, 9, SHIFT | CTRL | META, 1],
      ["shiftAltCtrl", [[3, 3]], 0, 9, SHIFT | ALT | CTRL, 1], ["rangeHeadSide focused", [[3, 6]], 0, 9, SHIFT, 1],
      ["invertedRange focused", [[6, 3]], 0, 9, SHIFT, 1]] as [string, number[][], number, number, number, number][]) {
      const [pt] = await measure(doc, [], [{pos: p(pos)}])
      const unfocusedRange = !name.includes("focused") && ranges[0][0] != ranges[0][1]
      F(B("basicMouseSelection.B4", "MouseSelection.constructor.B1", ...(unfocusedRange ? ["isInPrimarySelection.B2", "MouseSelection.up.B1", "handlers.mousedown.B8"] : [])), "C.extend",
        [...mount(doc, [multi()], sel(ranges.map(r => r.map(p)), main)), ...(name.includes("focused") ? focus() : []), st("dd", watch("mousedown")), press(pt, {modifiers: mods, clickCount: cc}),
         st("g", gesture(["extend", "multiple"])), release(pt, {modifiers: mods, clickCount: cc})],
        {log: $("log"), gesture: $("g"), prevented: $("dd")}, {...extra, note: name})
    }
    {
      const [a6, m14] = await measure(doc, [], [{pos: p(6)}, {pos: p(14)}])
      F(B("basicMouseSelection.B4"), "C.extend.drag",
        [...mount(doc, [], sel([[p(3), p(3)]])), press(a6, {modifiers: SHIFT}), mark("-- drag to 14"), moveTo(m14, {modifiers: SHIFT}), release(m14, {modifiers: SHIFT})],
        {log: $("log")}, extra)
    }
    // the add-range modifier, on linux (Ctrl) and mac (Meta)
    for (const platform of ["linux", "mac"]) {
      const mod = platform == "mac" ? META : CTRL, other = platform == "mac" ? CTRL : META
      const pe = {...extra, platform}
      const three = [[0, 2].map(p), [p(5), p(5)], [12, 15].map(p)]
      const cases: [string, string[], number[][], number, number, number, any[], number, boolean][] = [
        ["add", ["addsSelectionRange.B2", "basicMouseSelection.B6", "MouseSelection.constructor.B1"], [[p(3), p(3)]], 0, 9, mod, [], 1, true],
        ["otherModifier", ["addsSelectionRange.B2", "basicMouseSelection.B7"], [[p(3), p(3)]], 0, 9, other, [], 1, true],
        ["addNoMultiple", ["MouseSelection.constructor.B1", "basicMouseSelection.B7"], [[p(3), p(3)]], 0, 9, mod, [], 1, false],
        ["removeBeforeMain", ["basicMouseSelection.B5", "removeRangeAround.B1"], three, 1, 1, mod, [], 1, true],
        ["removeMain", ["basicMouseSelection.B5", "removeRangeAround.B1"], three, 1, 5, mod, [], 1, true],
        ["removeAfterMain", ["basicMouseSelection.B5", "removeRangeAround.B1"], three, 1, 13, mod, [], 1, true],
        ["removeAtRangeEdge", ["basicMouseSelection.B5", "removeRangeAround.B1"], three, 1, 2, mod, [], 1, true],
        ["insideOnlyRange", ["basicMouseSelection.B6", "isInPrimarySelection.B2", "handlers.mousedown.B8"], [[1, 4].map(p)], 0, 2, mod, [], 1, true],
        ["doubleInsideRange", ["basicMouseSelection.B6", "rangeForClick.B2"], three, 1, 13, mod, [], 2, true],
      ]
      if (platform == "linux") cases.push(
        ["customFacet", ["addsSelectionRange.B1", "basicMouseSelection.B6"], [[p(3), p(3)]], 0, 9, ALT, [op("ext.predicate", {facet: "clickAddsSelectionRange", log: $("plog"), name: "alt", rule: "altKey"})], 1, true],
        ["customFacetFirstWins", ["addsSelectionRange.B1", "basicMouseSelection.B7"], [[p(3), p(3)]], 0, 9, mod,
          [op("ext.predicate", {facet: "clickAddsSelectionRange", log: $("plog"), name: "alt", rule: "altKey"}), op("ext.predicate", {facet: "clickAddsSelectionRange", log: $("plog"), name: "always", rule: true})], 1, true],
        ["predicateNotCalled", ["MouseSelection.constructor.B1"], [[p(3), p(3)]], 0, 9, mod, [op("ext.predicate", {facet: "clickAddsSelectionRange", log: $("plog"), name: "always", rule: true})], 1, false])
      for (const [name, bs, ranges, main, pos, mods, ext, cc, allow] of cases) {
        const [pt] = await measure(doc, [], [{pos: p(pos)}], platform)
        F(B(...bs), "C.multiple",
          [L("plog"), ...mount(doc, [...(allow ? [multi()] : []), ...ext], sel(ranges, main)), press(pt, {modifiers: mods, clickCount: cc}),
           st("g", gesture(["multiple", "extend"])), release(pt, {modifiers: mods, clickCount: cc})],
          {log: $("log"), gesture: $("g"), predicate: $("plog")}, {...pe, note: name})
      }
      const [a6, m9] = await measure(doc, [], [{pos: p(6)}, {pos: p(9)}], platform)
      F(B("basicMouseSelection.B6", "basicMouseSelection.B3"), "C.multiple.drag",
        [...mount(doc, [multi()], sel([[p(1), p(1)]])), press(a6, {modifiers: mod}), mark("-- drag to 9"), moveTo(m9, {modifiers: mod}), release(m9, {modifiers: mod})],
        {log: $("log")}, pe)
    }
    // a press inside the selection: a possible drag
    {
      const [a5, a20] = await measure(doc, [], [{pos: p(5)}, {pos: p(20)}])
      const [c9] = await measure(doc, [], [{coords: p(9), side: -1}])
      const edge = {x: c9.right + 30, y: (c9.top + c9.bottom) / 2}
      const s29 = sel([[p(2), p(9)]])
      F(B("MouseSelection.constructor.B2", "isInPrimarySelection.B3", "handlers.mousedown.B6", "MouseSelection.up.B1", "MouseSelection.start.B1", "handlers.mousedown.B8"), "C.inSelection.press",
        [...mount(doc, [], s29), ...focus(), st("ranges", op("page.domRanges")), st("dd", watch("mousedown")), st("du", watch("mouseup")),
         press(a5), st("g", gesture()), st("t1", copy()), release(a5), st("g2", gesture())],
        {domRanges: $("ranges"), gesture: $("g"), atPress: $("t1"), log: $("log"), gestureAfterUp: $("g2"), mousedownPrevented: $("dd"), mouseupPrevented: $("du")}, extra)
      F(B("MouseSelection.constructor.B2", "rangeForClick.B2"), "C.inSelection.double",
        [...mount(doc, [], s29), ...focus(), press(a5, {clickCount: 2}), st("g", gesture()), release(a5, {clickCount: 2})], {gesture: $("g"), log: $("log")}, extra)
      F(B("isInPrimarySelection.B3", "MouseSelection.constructor.B2"), "C.inSelection.edgeOutside",
        [...mount(doc, [], s29), ...focus(), press(edge), st("g", gesture()), release(edge)], {gesture: $("g"), log: $("log")}, extra)
      F(B("isInPrimarySelection.B2", "MouseSelection.constructor.B2", "handlers.mousedown.B8"), "C.inSelection.noDomRange",
        [...mount(doc, [], s29), st("ranges", op("page.clearDomSelection")), st("dd", watch("mousedown")), press(a20), st("g", gesture()), st("t1", copy()), release(a20)],
        {domRanges: $("ranges"), gesture: $("g"), atPress: $("t1"), log: $("log"), mousedownPrevented: $("dd")}, extra)
      F(B("isInPrimarySelection.B1", "MouseSelection.constructor.B2"), "C.inSelection.emptyMain",
        [...mount(doc, [], sel([[p(5), p(5)]])), ...focus(), press(a5), st("g", gesture()), release(a5)], {gesture: $("g"), log: $("log")}, extra)
      // untrusted moves: a trusted one would start the browser's native drag at 4 px
      for (const [dx, name] of [[9, "smallMove"], [10, "bigMove"]] as [number, string][])
        F(B("MouseSelection.move.B2", "MouseSelection.up.B1", "MouseSelection.select.B1"), "C.inSelection.threshold",
          [...mount(doc, [], s29), ...focus(), st("p", mpt(p(5))), sdown($("p")), mark("-- move"), smove(mpt(p(5), dx)), st("g", gesture()), mark("-- release"),
           st("up", sup(mpt(p(5), dx))), st("g2", gesture())],
          {log: $("log"), gestureAfterMove: $("g"), upPrevented: $("up"), gestureAfterUp: $("g2")}, {...extra, note: name})
      // a dragstart during a possible drag (untrusted events): moves ignored, the release neither selects nor prevents
      F(B("handlers.dragstart.B2", "MouseSelection.move.B2", "MouseSelection.up.B2", "MouseSelection.destroy.B1"), "C.dragstartGesture",
        [...mount(doc, [], s29), ...focus(), sdown(mpt(p(5))), st("ds", dragEv("dragstart", dt())), st("g", gesture()), st("dc", read(["draggedContent"])),
         mark("-- a 40 px move"), smove(mpt(p(5), 40)), mark("-- release"), st("up", sup(mpt(p(5), 40))), st("g2", gesture()), st("dc2", read(["draggedContent"]))],
        {dragstartPrevented: $("ds"), gesture: $("g"), dragged: $("dc"), log: $("log"), upPrevented: $("up"), gestureAfterUp: $("g2"), draggedAfterUp: $("dc2")}, extra)
    }
    // the browser's own drag of the selection, trusted: small steps start it before cm6's threshold; a 40 px jump
    // passes cm6's threshold first (the selection changes, then the drag starts)
    {
      const [a5, ...steps] = await measure(doc, [], [{pos: p(5)}, {pos: p(5), dx: 2}, {pos: p(5), dx: 4}, {pos: p(5), dx: 6}, {pos: p(5), dx: 8}])
      const [drop] = await measure(doc, [], [{pos: p(19)}])
      const jump = {x: a5.x + 40, y: a5.y}, jump2 = {x: a5.x + 45, y: a5.y}
      const W = ["dragstart", "dragend", "drop", "mouseup", "mousemove"]
      const watches = W.map(t => st("w_" + t, watch(t))), wout = Object.fromEntries(W.map(t => [t, $("w_" + t)]))
      F(B("handlers.dragstart.B2", "handlers.dragstart.B1", "MouseSelection.destroy.B1", "MouseSelection.move.B1", "dropText.B3", "dropText.B4",
        "handlers.drop.B5", "dragMovesSelection.B2", "handlers.dragstart.B3", "MouseSelection.move.B2"), "C.nativeDrag.steps",
        [...mountDoc(doc, [], sel([[p(2), p(9)]])), ...focus(), ...watches, st("tStart", op("page.watchTransfer", {type: "dragstart"})),
         st("tDrop", op("page.watchTransfer", {type: "drop"})), press(a5), ...steps.map(s => moveTo(s)),
         st("dc", read(["draggedContent"])), moveTo(drop), release(drop), st("g", gesture()), st("dc2", read(["draggedContent"])),
         mark("-- a move with no button"), idle(), st("g2", gesture())],
        {log: $("log"), dragged: $("dc"), gestureAfterRelease: $("g"), draggedAfterRelease: $("dc2"), gestureAfterIdle: $("g2"), events: wout,
         transferAtDragstart: $("tStart"), transferAtDrop: $("tDrop")}, extra)
      F(B("MouseSelection.move.B2", "handlers.dragstart.B1", "handlers.dragstart.B2"), "C.nativeDrag.jump",
        [...mountDoc(doc, [], sel([[p(2), p(9)]])), ...focus(), ...watches, press(a5), moveTo(jump), st("dc", read(["draggedContent"])), st("g", gesture()),
         moveTo(jump2), release(jump2), idle()],
        {log: $("log"), dragged: $("dc"), gesture: $("g"), events: wout}, extra)
    }
    // a move with no button ends the gesture; an input.type transaction ends it; other changes are mapped
    {
      const [a, m8, m9, m14] = await measure(doc, [], [{pos: p(2)}, {pos: p(8)}, {pos: p(9)}, {pos: p(14)}])
      F(B("MouseSelection.move.B1", "MouseSelection.destroy.B1"), "C.release",
        [...mount(doc), press(a), mark("-- a move with no button"), moveTo(m8, {button: "none"}), st("g", gesture()), mark("-- a later move"), moveTo(m9), st("g2", gesture())],
        {log: $("log"), gesture: $("g"), gestureLater: $("g2")}, extra)
      F(B("MouseSelection.update.B1", "MouseSelection.destroy.B1"), "C.update.inputType",
        [...mount(doc), press(a), dispatch(rec({changes: {from: 0, insert: "X"}, userEvent: "input.type"})), st("g", gesture()), mark("-- a move"), moveTo(m8)],
        {gesture: $("g"), log: $("log")}, extra)
      F(B("basicMouseSelection.B2", "MouseSelectionStyle.update.B1"), "C.update.otherChange",
        [...mount(doc), press(a), dispatch(rec({changes: {from: 0, insert: "XYZ"}, userEvent: "input.paste"})), st("g", gesture()), mark("-- move to the old point of 14"),
         moveTo(m14), release(m14)], {gesture: $("g"), log: $("log")}, extra)
      F(B("basicMouseSelection.B2", "basicMouseSelection.B6"), "C.update.startSelMapped",
        [...mount(doc, [multi()], sel([[p(10), p(10)]])), press(a, {modifiers: CTRL}), dispatch(rec({changes: {from: 0, insert: "XYZ"}})), mark("-- move to the old point of 8"),
         moveTo(m8, {modifiers: CTRL}), release(m8, {modifiers: CTRL})], {log: $("log")}, extra)
    }
    // mouseSelectionStyle: facet order, any button, update answering true re-queries 20 ms later
    {
      const [a] = await measure(doc, [], [{pos: p(2)}])
      const styles = [op("ext.style", {log: $("slog"), name: "first"}), op("ext.style", {log: $("slog"), name: "second", give: true, sels: [[p(4), p(4)], [p(6), p(6)]], again: $("again")}),
        op("ext.style", {log: $("slog"), name: "third"})]
      F(B("handlers.mousedown.B2", "MouseSelectionStyle.B1", "MouseSelectionStyle.get.B1", "MouseSelectionStyle.update.B1", "MouseSelection.update.B2", "MouseSelection.select.B1"), "C.style",
        [L("slog"), st("again", op("object")), op("cell.set", {cell: $("again"), key: "value", value: false}), ...mount(doc, styles), st("dd", watch("mousedown")),
         press(a, {button: "right"}), st("s1", copy("slog")), st("t1", copy()), op("cell.set", {cell: $("again"), key: "value", value: true}),
         dispatch(rec({changes: {from: 0, insert: "Q"}})), st("s2", copy("slog")), adv(19), st("t19", copy()), adv(1), st("t20", copy()), st("s3", copy("slog")),
         release(a, {button: "right"}), st("g", gesture())],
        {pressCalls: $("s1"), pressLog: $("t1"), afterChange: $("s2"), at19: $("t19"), at20: $("t20"), callsAt20: $("s3"), mousedownPrevented: $("dd"), gestureAfterUp: $("g")}, extra)
      F(B("MouseSelection.update.B2"), "C.styleAfterUp",
        [L("slog"), st("again", op("object")), op("cell.set", {cell: $("again"), key: "value", value: true}),
         ...mount(doc, [op("ext.style", {log: $("slog"), name: "s", give: true, sels: [[p(1), p(1)], [p(2), p(2)], [p(3), p(3)]], again: $("again")})]),
         press(a), st("t0", copy()), release(a), st("g", gesture()), adv(20), st("t20", copy()), adv(40), st("t60", copy())],
        {atPress: $("t0"), gestureAfterUp: $("g"), at20: $("t20"), at60: $("t60"), calls: $("slog")}, extra)
      F(B("MouseSelection.select.B1", "handlers.mousedown.B6", "handlers.mousedown.B8"), "C.styleThrow",
        [L("slog"), L("sink"), st("errs", op("page.errors")), ...mount(doc, [op("ext.exceptionSink", {log: $("sink")}),
          op("ext.style", {log: $("slog"), name: "past", give: true, sels: [[1000, 1000]]})]), st("dd", watch("mousedown")), press(a),
         st("g", gesture()), st("s", selFull()), st("e", copy("errs")), release(a)],
        {errors: $("e"), sink: $("sink"), log: $("log"), mousedownPrevented: $("dd"), gesture: $("g"), selection: $("s")}, extra)
    }
    // atomic ranges: the gesture's selection is moved out of them
    {
      const atoms = op("ext.atomic", {ranges: [[p(3), p(8)]]})
      const [a5, m14, a7, a1] = await measure(doc, [atoms], [{pos: p(5)}, {pos: p(14)}, {pos: p(7)}, {pos: p(1)}])
      F(B("MouseSelectionStyle.get.B2"), "C.atoms",
        [...mount(doc, [atoms]), press(a5), mark("-- drag to 14"), moveTo(m14), release(m14), dispatch({selection: {anchor: 0}}), mark("-- a click at 7"), ...click(a7),
         dispatch({selection: {anchor: p(20)}}), mark("-- a double click at 1"), ...click(a1, {clickCount: 2})], {log: $("log")}, extra)
    }
  }
  // buttons other than the main one, with no style
  {
    const [a, a10] = await measure(D, [], [{pos: 6}, {pos: 10}])
    for (const vr of VARIANTS) for (const button of ["right", "middle"]) {
      const [ab] = vr === ASCII ? [a] : await measure(vr.doc(D), [], [{pos: vr.p(6)}])
      F(B("handlers.mousedown.B4", "handlers.mousedown.B8"), "C.buttons",
        [...mountDoc(vr.doc(D)), ...(button == "middle" ? [op("page.preventCapture", {type: "paste"})] : []), st("pp", watch("paste")),
         set("lastSelectionOrigin", null), st("dd", watch("mousedown")), press(ab, {button}), st("g", gesture()), st("o", read(["lastSelectionOrigin", "lastSelectionTime"])),
         st("now", op("clock.now")), release(ab, {button})], {gesture: $("g"), origin: $("o"), now: $("now"), mousedownPrevented: $("dd"), log: $("log"), pastes: $("pp")},
        {variant: vr.name, note: button == "middle" ? "button 1: on linux the browser also moves the DOM selection and fires a paste of its primary selection, whose text is whatever the browser selected last in any page; the program prevents that paste in a capture listener, so cm6 does not handle it (view.eventBelongsToEditor.B2) and the output does not turn on the order the programs ran in" : "button 2"})
    }
    // a throwing predicate with allowMultipleSelections: the exception leaves the handler, after the constructor added
    // the gesture's document listeners; a move of 32 px and the release reach the unregistered gesture
    F(B("MouseSelection.constructor.B1"), "C.predicateThrow",
      [L("plog"), L("sink"), st("errs", op("page.errors")), ...mount(D, [multi(), op("ext.exceptionSink", {log: $("sink")}),
        op("ext.predicate", {facet: "clickAddsSelectionRange", log: $("plog"), name: "boom", rule: true, throws: true})]), st("dd", watch("mousedown")),
       st("du", watch("mouseup")), st("ds", watch("dragstart")), press(a), st("g", gesture()), st("e", copy("errs")), mark("-- a move to 10"), moveTo(a10),
       mark("-- release"), release(a10), st("g2", gesture()), st("dc", read(["draggedContent"])), mark("-- a later move back to 6"), moveTo(a),
       st("dc2", read(["draggedContent"])), idle()],
      {errors: $("errs"), errorsAtPress: $("e"), sink: $("sink"), predicate: $("plog"), log: $("log"), gesture: $("g"), gestureAfterUp: $("g2"),
       draggedAfterUp: $("dc"), draggedAfterMove: $("dc2"), mousedownPrevented: $("dd"), mouseupPrevented: $("du"), dragstartPrevented: $("ds")},
      {note: "trusted: the press is not prevented, so the browser's own selection runs and, after the move, its drag"})
    // the same with untrusted events, which have no browser default: the release reaches the unregistered gesture
    F(B("MouseSelection.constructor.B1"), "C.predicateThrow",
      [L("plog"), L("sink"), st("errs", op("page.errors")), ...mount(D, [multi(), op("ext.exceptionSink", {log: $("sink")}),
        op("ext.predicate", {facet: "clickAddsSelectionRange", log: $("plog"), name: "boom", rule: true, throws: true})]),
       st("p6", mpt(6)), st("p10", mpt(10)), st("dd", sdown($("p6"))), st("g", gesture()), mark("-- a move to 10"), st("dm", smove($("p10"))),
       mark("-- release"), st("du", sup($("p10"))), st("g2", gesture()), mark("-- a later move back to 6"), st("dm2", smove($("p6")))],
      {errors: $("errs"), sink: $("sink"), predicate: $("plog"), log: $("log"), gesture: $("g"), gestureAfterUp: $("g2"),
       mousedownPrevented: $("dd"), moveToPrevented: $("dm"), mouseupPrevented: $("du"), moveBackPrevented: $("dm2")},
      {note: "untrusted"})
    // a plugin handler that handles mousedown keeps the built-in one from running
    F(B("handlers.B1"), "C.pluginFirst",
      [L("hlog"), ...mount(D, [op("ext.handlers", {log: $("hlog"), kind: "handlers", map: {mousedown: {name: "plugin", returns: true}}})]), st("dd", watch("mousedown")),
       press(a), st("g", gesture()), release(a)], {handlers: $("hlog"), gesture: $("g"), log: $("log"), mousedownPrevented: $("dd")})
  }
  // a press within 2000 ms of a touch is not handled
  {
    for (const vr of VARIANTS) {
     const [a] = await measure(vr.doc(D), [], [{pos: vr.p(6)}])
     for (const ago of [0, 1999, 2000, 2001])
      F(B("handlers.mousedown.B1", "observers.touchstart.B1", ...(ago < 2000 ? ["handlers.mousedown.B8"] : [])), "C.touch",
        [...mount(vr.doc(D)), op("input.touch", {type: "start", points: [{x: 300, y: 60}]}), op("input.touch", {type: "end"}), st("t", read(["lastTouchTime"])),
         set("lastSelectionOrigin", null), adv(ago), st("dd", watch("mousedown")), press(a), st("g", gesture()), st("o", read(["lastSelectionOrigin"])), release(a)],
        {touch: $("t"), gesture: $("g"), origin: $("o"), mousedownPrevented: $("dd"), log: $("log")}, {variant: vr.name, note: ago + " ms after the touch"})
    }
  }
  // click counts
  {
    const d2 = "foo bar_baz, qux\n\nlast line"
    const one = async (doc: string, pos: number, side: number, cc: number, bs: string[], note: string, extensions: any[] = []) => {
      const [pt] = await measure(doc, extensions, [{pos, side}])
      F(B(...bs), "C.detail", [...mount(doc, extensions), ...click(pt, {clickCount: cc})], {log: $("log")}, {note})
    }
    for (const cc of [0, 1, 2, 3, 4, 5])
      await one(d2, 5, 1, cc, cc == 1 ? ["rangeForClick.B1", "getClickType.B1"] : cc == 2 ? ["rangeForClick.B2", "getClickType.B1"] : ["rangeForClick.B3", "getClickType.B1"], "inWord, click count " + cc)
    for (const [pos, side, note] of [[3, 1, "space"], [11, 1, "comma"], [7, 1, "underscore"], [15, -1, "line end"], [0, 1, "line start"], [17, 1, "empty line"]] as [number, number, string][])
      await one(d2, pos, side, 2, ["rangeForClick.B2"], "double: " + note)
    for (const [pos, note] of [[5, "first line"], [17, "empty line"], [20, "last line"]] as [number, string][])
      await one(d2, pos, 1, 3, ["rangeForClick.B3"], "triple: " + note)
    const d3 = "a\u{1D400}b ćd 中文 x\nnext"
    for (const [pos, cc, note] of [[1, 2, "astral word"], [5, 2, "combining mark"], [9, 2, "CJK"], [9, 3, "triple"]] as [number, number, string][])
      await one(d3, pos, 1, cc, [cc == 2 ? "rangeForClick.B2" : "rangeForClick.B3"], note)
    const d4 = "ab אבג cd\r\nnext"
    await one(d4, 4, 1, 2, ["rangeForClick.B2"], "Hebrew word in a mixed line")
    await one(d4, 4, 1, 3, ["rangeForClick.B3"], "triple on a mixed line, CRLF")
    await one("aaa\nbbb\nccc", 6, 1, 3, ["rangeForClick.B3"], "a replace decoration 2..5 joins lines 1 and 2", [op("ext.replace", {from: 2, to: 5})])
    await one("a b\nc\rd", 0, 1, 3, ["rangeForClick.B3"], "U+2028 inside line 1, a lone CR between lines 2 and 3")
  }
  // seeded double clicks, triple clicks and drags over random documents
  {
    const pieces = ["word", "x", "\u{1D400}\u{1D401}", "中文", "é", "אב", " ", "  ", ",", "_", "\u{1F600}"]
    for (let i = 0; i < 12; i++) {
      const lines: string[] = []
      for (let l = 0; l < 3; l++) { let s = ""; const k = R.int(6); for (let j = 0; j < k; j++) s += R.pick(pieces); lines.push(s) }
      const doc = lines.join("\n"), len = doc.length
      // a position at a code point boundary
      const at = () => { let q = R.int(len + 1); while (q > 0 && q < len && /[\udc00-\udfff]/.test(doc[q])) q--; return q }
      const kind = i % 3, from = at(), to = at()
      const [pa, pb] = await measure(doc, [], [{pos: from}, {pos: to}])
      if (kind < 2) F(B(kind == 0 ? "rangeForClick.B2" : "rangeForClick.B3"), "RS.click", [...mount(doc), ...click(pa, {clickCount: kind + 2})], {log: $("log")}, {seed: SEED, note: "seeded " + i})
      else F(B("basicMouseSelection.B3", "rangeForClick.B1"), "RS.drag", [...mount(doc), press(pa), moveTo(pb), release(pb)], {log: $("log")}, {seed: SEED, note: "seeded " + i})
    }
  }

  // ===== CS. the auto-scroll of a drag (input.ts:412-466)
  {
    const lines = Array.from({length: 60}, (_, i) => "line " + i + " " + "x".repeat(i % 7)).join("\n")
    const theme = op("ext.theme", {spec: {"&": {height: "200px"}, ".cm-scroller": {overflow: "auto"}}})
    const [a, box] = await measure(lines, [theme], [{pos: 2}, {scroller: true}])
    const sp = (as: string) => st(as, gesture(["scrollSpeed", "scrolling"]))
    const ys = [["outsideMargin", box.bottom - 7], ["atMargin", box.bottom - 6], ["insideMargin", box.bottom - 2], ["past20", box.bottom + 20]] as [string, number][]
    F(B("MouseSelection.constructor.B3", "MouseSelection.move.B4", "MouseSelection.setScrollSpeed.B1", "MouseSelection.scroll.B1", "MouseSelection.scroll.B2"), "CS.vertical",
      [...mount(lines, [theme]), press(a), st("parents", gesture(["scrollParents"])), ...ys.flatMap(([k, y]) => [moveTo({x: 100, y}), sp(k)]),
       mark("-- ticks"), st("s0", op("view.scrollerBox", {view: V})), adv(49), st("s49", op("view.scrollerBox", {view: V})), st("t49", copy()), adv(1),
       st("s50", op("view.scrollerBox", {view: V})), st("t50", copy()), adv(50), st("s100", op("view.scrollerBox", {view: V})), st("t100", copy()),
       moveTo({x: 100, y: box.top + 3}), sp("top"), moveTo({x: 100, y: box.top + 100}), sp("middle"), adv(100), st("s200", op("view.scrollerBox", {view: V})),
       moveTo({x: 797, y: box.top + 100}), sp("windowRight"), moveTo({x: 3, y: box.top + 100}), sp("windowLeft"), moveTo({x: -30, y: box.top + 100}), sp("pastLeft"),
       release({x: -30, y: box.top + 100}), st("g", gesture())],
      {parents: $("parents"), ...Object.fromEntries(ys.map(([k]) => [k, $(k)])), scroller0: $("s0"), scroller49: $("s49"), log49: $("t49"), scroller50: $("s50"), log50: $("t50"),
       scroller100: $("s100"), log100: $("t100"), top: $("top"), middle: $("middle"), scrollerAfterStop: $("s200"), windowRight: $("windowRight"), windowLeft: $("windowLeft"),
       pastLeft: $("pastLeft"), gestureAfterUp: $("g")})
    const gut = [theme, op("ext.lineNumbers")]
    const [ga, gr] = await measure(lines, gut, [{pos: 2}, {gutter: true}])
    F(B("MouseSelection.move.B3", "MouseSelection.move.B4"), "CS.gutter",
      [...mount(lines, gut), press(ga), st("gr", op("view.gutterRight", {view: V})), moveTo({x: gr + 6, y: 100}), st("edge", gesture(["scrollSpeed"])),
       moveTo({x: gr + 7, y: 100}), st("outside", gesture(["scrollSpeed"])), moveTo({x: gr - 10, y: 100}), st("past10", gesture(["scrollSpeed"])), release({x: gr - 10, y: 100})],
      {gutterRight: $("gr"), edge: $("edge"), outside: $("outside"), past10: $("past10")})
    const big = Array.from({length: 3000}, (_, i) => "row " + i).join("\n")
    const [wa, size] = await measure(big, [], [{pos: 2}, {size: true}])
    F(B("MouseSelection.constructor.B3", "MouseSelection.move.B3", "MouseSelection.scroll.B1", "MouseSelection.scroll.B2"), "CS.window",
      [...mount(big), press(wa), st("parents", gesture(["scrollParents"])), st("size", op("page.size")), moveTo({x: 100, y: size.innerHeight - 1}),
       st("speed", gesture(["scrollSpeed"])), st("w0", op("page.scroll", {view: V})), adv(50), st("w50", op("page.scroll", {view: V})), st("t50", copy()),
       release({x: 100, y: size.innerHeight - 1})],
      {parents: $("parents"), size: $("size"), speed: $("speed"), window0: $("w0"), window50: $("w50"), log50: $("t50")})
  }

  // ===== E. eventBelongsToEditor (input.ts:511-519)
  {
    const widgets = op("ext.widgets", {specs: [{from: 1, name: "ign", ignore: "all"}, {from: 3, name: "take", ignore: "none"}, {from: 5, name: "byType", ignore: "notX"},
      {from: 7, name: "hidden", ignore: "all", hidden: true}]})
    const ext = [op("ext.handlers", {log: $("hlog"), kind: "observers", map: {x: {name: "obs"}, y: {name: "obs"}, z: {name: "obs"}}}),
      op("ext.handlers", {log: $("hlog"), kind: "handlers", map: {x: {name: "handler"}, y: {name: "handler"}, z: {name: "handler"}}}), widgets]
    const fx = (type: string, target: any, bubbles: boolean, label: string) => [mark("-- " + label, "hlog"), op("event.fire", {view: V, type, target, init: {bubbles, cancelable: true}})]
    F(B("eventBelongsToEditor.B4"), "E.belongs.targets",
      [L("hlog"), ...mount(D, ext), ...fx("x", "content", true, "content"), ...fx("x", {line: 0}, true, "line"), ...fx("x", {selector: ".w-ign"}, true, "widget ignoring"),
       ...fx("x", {selector: ".w-take"}, true, "widget taking"), ...fx("x", {selector: ".w-byType"}, true, "widget ignoring all but x"),
       ...fx("x", {selector: ".w-hidden"}, true, "hidden widget")], {log: $("hlog")})
    F(B("eventBelongsToEditor.B1", "eventBelongsToEditor.B2"), "E.belongs.prevented",
      [L("hlog"), ...mount(D, ext), op("page.preventCapture", {type: "y"}), ...fx("y", "content", false, "not bubbling, prevented"), ...fx("y", {line: 0}, true, "bubbling, prevented")],
      {log: $("hlog")})
    F(B("eventBelongsToEditor.B3"), "E.belongs.detached",
      [L("hlog"), ...mount(D, ext), op("page.appendMarker", {view: V, line: 0}), op("page.detachCapture", {type: "z"}), ...fx("z", {selector: ".probe-marker"}, true, "target detached")],
      {log: $("hlog")})
    const [w] = await measure(D, [widgets], [{rect: ".w-ign"}])
    const wp = {x: w.left + 2, y: w.top + 2}
    F(B("eventBelongsToEditor.B4"), "E.belongs.mousedownInWidget",
      [L("hlog"), ...mount(D, [widgets]), st("dd", watch("mousedown")), press(wp), st("g", gesture()), release(wp)], {gesture: $("g"), mousedownPrevented: $("dd"), log: $("log")})
    const [a] = await measure(D, [], [{pos: 2}])
    F(B("handlers.mousedown.B5"), "E.mousedownFocus",
      [...mount(D), op("page.focusInput"), st("before", op("page.active", {view: V})), st("f0", op("view.hasFocus", {view: V})), press(a),
       st("after", op("page.active", {view: V})), st("f1", op("view.hasFocus", {view: V})), release(a)],
      {activeBefore: $("before"), focusedBefore: $("f0"), activeAfter: $("after"), focusedAfter: $("f1"), log: $("log")})
  }

  // ===== O. observers: wheel, touch; the built-in keydown handler (input.ts:589-615)
  for (const vr of VARIANTS) {
    const fields = ["touchActive", "lastTouchTime", "lastTouchX", "lastTouchY", "lastSelectionOrigin"]
    const OD = vr.doc(D), ov = {variant: vr.name}
    F(B("observers.wheel.input.B1"), "O.wheel",
      [...mount(OD), adv(37), op("event.fire", {view: V, type: "wheel", class: "WheelEvent", init: {bubbles: true, deltaY: 10}}), st("w1", read(["lastWheelEvent"])),
       adv(5), op("event.fire", {view: V, type: "mousewheel", init: {bubbles: true}}), st("w2", read(["lastWheelEvent"])), st("now", op("clock.now"))],
      {wheel: $("w1"), mousewheel: $("w2"), now: $("now")}, ov)
    F(B("observers.touchstart.B1", "observers.touchmove.B1", "observers.touchend.B1"), "O.touch",
      [L("tlog"), ...mount(OD, [op("ext.handlers", {log: $("tlog"), kind: "observers", map: {touchstart: {name: "ts"}}})]), set("lastSelectionOrigin", null), adv(3), op("input.touch", {type: "start", points: [{x: 40.5, y: 30}]}), st("start", read(fields)),
       set("lastSelectionOrigin", null), op("input.touch", {type: "move", points: [{x: 60, y: 30}]}), st("move", read(fields)),
       op("input.touch", {type: "end"}), st("end", read(fields)), adv(3), op("input.touch", {type: "start", points: [{x: 20, y: 15}, {x: 99, y: 40}]}), st("two", read(fields)),
       op("input.touch", {type: "cancel"}), st("cancel", read(fields)), adv(3), op("input.touch", {type: "start", points: [{x: 20, y: 15}, {x: 30, y: 15}]}),
       st("twoOneLine", read(fields)), op("input.touch", {type: "end"}), st("now", op("clock.now"))],
      {start: $("start"), move: $("move"), end: $("end"), twoPoints: $("two"), cancel: $("cancel"), twoPointsOneLine: $("twoOneLine"), touchstarts: $("tlog"), now: $("now")},
      {...ov, note: "a trusted start of two points fires one touchstart per point, each targeting the element under its point: points on two lines leave the second point, points on one line the first"})
    if (vr === ASCII) F(B("observers.touchstart.B1"), "O.touchNoTouch",
      [...mount(D), op("event.fire", {view: V, type: "touchstart", init: {bubbles: true}, define: {targetTouches: []}}), st("r", read(fields)), st("now", op("clock.now"))],
      {state: $("r"), now: $("now")}, {note: "an untrusted touchstart with no target touch"})
    const kf = ["lastSelectionOrigin", "tabFocusMode"]
    F(B("handlers.keydown.B1", "handlers.keydown.B2"), "O.keydown",
      [...mount(OD), op("view.focus", {view: V}), adv(20), set("lastSelectionOrigin", null), op("input.key", {key: "ArrowLeft", code: "ArrowLeft", keyCode: 37}), st("plain", read(kf)),
       adv(10), op("input.key", {key: "Escape", code: "Escape", keyCode: 27}), st("esc", read(kf)), st("now", op("clock.now")),
       op("input.set", {view: V, field: "tabFocusMode", value: 0}), op("input.key", {key: "Escape", code: "Escape", keyCode: 27}), st("escOn", read(kf))],
      {plain: $("plain"), escape: $("esc"), now: $("now"), escapeWhenOn: $("escOn")}, ov)
    if (vr === ASCII) F(B("handlers.keydown.B1"), "O.keydownHandled",
      [L("klog"), ...mount(D, [op("ext.keymap", {log: $("klog"), key: "Escape", name: "esc", returns: true})]), op("view.focus", {view: V}), adv(20), set("lastSelectionOrigin", null),
       op("input.key", {key: "Escape", code: "Escape", keyCode: 27}), st("r", read(kf))], {keymap: $("klog"), state: $("r")})
  }

  // ===== P. paste (input.ts:541-575, :787-797)
  const PD = "one\ntwo\nthree\nfour"
  for (const vr of VARIANTS) {
    const p = vr.p, doc = vr.doc(PD), extra = {variant: vr.name}
    const s13 = sel([[p(1), p(3)]])
    const paste = (data?: any) => st("pv", clipEv("paste", data))
    const basic = (bs: string[], note: string, data: any, selection: any = s13, ext: any[] = []) =>
      F(B(...bs), "P.basic", [...mountDoc(doc, ext, selection), paste(data)], {prevented: $("pv"), log: $("log")}, {...extra, note})
    basic(["handlers.paste.B2", "doPaste.B4", "doPaste.B5"], "plain", dt({"text/plain": "XY"}))
    basic(["handlers.paste.B2"], "uri-list", dt({"text/uri-list": "http://a.b/"}))
    basic(["handlers.paste.B2"], "plain over uri-list", dt({"text/plain": "P", "text/uri-list": "http://a.b/"}))
    basic(["doPaste.B5"], "no data", dt({}))
    basic(["doPaste.B5"], "no data at a cursor", dt({}), sel([[p(2), p(2)]]))
    basic(["doPaste.B4"], "two lines over a range", dt({"text/plain": "a\nbc"}))
    basic(["doPaste.B1", "doPaste.B4"], "CRLF and a lone CR", dt({"text/plain": "a\r\nb\rc"}), sel([[0, 0]]))
    basic(["doPaste.B1", "doPaste.B3"], "U+2028 is not a line break", dt({"text/plain": "a b"}), sel([[0, 0]]))
    basic(["doPaste.B3", "doPaste.B5"], "astral text", dt({"text/plain": "\u{1F600}x"}), sel([[p(4), p(4)]]))
    basic(["handlers.paste.B1"], "read-only", dt({"text/plain": "XY"}), s13, [op("ext.readOnly")])
    basic(["handlers.paste.B1"], "not editable", dt({"text/plain": "XY"}), s13, [op("ext.editable", {value: false})])
    const three = sel([[p(1), p(1)], [5, 7].map(p), [p(18), p(18)]], 2)
    for (const [text, note, bs] of [["A\nBB\nC", "three lines", ["doPaste.B3"]], ["A\nB", "two lines, three ranges", ["doPaste.B4"]],
      ["A\r\nB\r\nC", "CRLF lines", ["doPaste.B3", "doPaste.B1"]], ["A\nB\n", "the last line empty", ["doPaste.B3"]]] as [string, string, string[]][])
      F(B(...bs), "P.byLine", [...mountDoc(doc, [multi()], three), paste(dt({"text/plain": text}))], {prevented: $("pv"), log: $("log")}, {...extra, note})
    F(B("doPaste.B3"), "P.byLine", [...mountDoc(doc, [], sel([[1, 2].map(p)])), paste(dt({"text/plain": "Q"}))], {log: $("log")}, {...extra, note: "one range, one line"})
    F(B("textFilter.B1", "doPaste.B1"), "P.filter",
      [L("flog"), ...mountDoc(doc, [op("ext.clipFilter", {facet: "input", log: $("flog"), name: "upper", transform: "upper"}),
        op("ext.clipFilter", {facet: "input", log: $("flog"), name: "bang", transform: "bang"})], s13), paste(dt({"text/plain": "ab"}))],
      {prevented: $("pv"), filters: $("flog"), log: $("log")}, extra)
    F(B("doPaste.B5", "textFilter.B1"), "P.filter",
      [L("flog"), ...mountDoc(doc, [op("ext.clipFilter", {facet: "input", log: $("flog"), name: "empty", transform: "empty"})], s13), paste(dt({"text/plain": "ab"}))],
      {prevented: $("pv"), filters: $("flog"), log: $("log")}, {...extra, note: "a filter giving the empty string"})
  }

  // ===== K. copy and cut (input.ts:815-869)
  for (const vr of VARIANTS) {
    const p = vr.p, doc = vr.doc(PD), extra = {variant: vr.name}
    const cut = (type: string, as: string) => [st(as + "Data", dt({"text/html": "<b>old</b>"})), st(as, clipEv(type, $(as + "Data"))), st(as + "Clip", op("clip.read", {data: $(as + "Data")}))]
    F(B("handlers.copy.B1"), "K.copy.unfocused",
      [...mountDoc(doc, [], sel([[1, 6].map(p)])), st("r", op("page.clearDomSelection")), op("view.observerFlush", {view: V}), ...cut("copy", "c")],
      {prevented: $("c"), clipboard: $("cClip"), log: $("log")}, extra)
    F(B("copiedRange.B1", "copiedRange.B3", "handlers.copy.B4", "handlers.copy.B5", "handlers.copy.B3"), "K.copy.range",
      [...mountDoc(doc, [], sel([[1, 6].map(p)])), ...focus(), ...cut("copy", "c"), mark("-- cut"), ...cut("cut", "k")],
      {copy: $("c"), copyClip: $("cClip"), cut: $("k"), cutClip: $("kClip"), log: $("log")}, extra)
    F(B("copiedRange.B1", "handlers.copy.B4"), "K.copy.ranges",
      [...mountDoc(doc, [multi()], sel([[0, 2].map(p), [p(5), p(5)], [14, 9].map(p)])), ...focus(), ...cut("copy", "c"), mark("-- cut"), ...cut("cut", "k")],
      {copy: $("c"), copyClip: $("cClip"), cut: $("k"), cutClip: $("kClip"), log: $("log")}, extra)
    const pasteData = (as: string) => st("pv", clipEv("paste", $(as)))
    F(B("copiedRange.B2", "handlers.copy.B3", "doPaste.B1", "doPaste.B2"), "K.linewise",
      [...mountDoc(doc, [multi()], sel([[p(1), p(1)], [p(2), p(2)], [p(9), p(9)]])), ...focus(), ...cut("copy", "c"),
       dispatch(rec({selection: sel([[p(15), p(15)], [p(16), p(16)]])})), mark("-- the copied data pasted at two cursors of one line"), pasteData("cData")],
      {copy: $("c"), copyClip: $("cClip"), pastePrevented: $("pv"), log: $("log")}, extra)
    F(B("copiedRange.B2", "doPaste.B2", "doPaste.B4", "doPaste.B1"), "K.linewise.one",
      [...mountDoc(doc, [multi()], sel([[p(5), p(5)]])), ...focus(), ...cut("copy", "c"),
       dispatch(rec({selection: sel([[p(10), p(10)], [p(11), p(11)], [p(16), p(16)]])})), mark("-- pasted at three cursors"), pasteData("cData"),
       dispatch(rec({selection: sel([[1, 2].map(p)])})), mark("-- pasted over a range"), pasteData("cData"),
       dispatch(rec({selection: sel([[0, 0]])})), mark("-- another text"), st("pv2", clipEv("paste", dt({"text/plain": "two "})))],
      {copy: $("c"), copyClip: $("cClip"), log: $("log")}, extra)
    {
      const d = vr.doc("ab\n\ncd")
      F(B("copiedRange.B2", "handlers.copy.B4", "handlers.copy.B2"), "K.linewise.cutEdges",
        [...mountDoc(d, [multi()], sel([[p(5), p(5)]])), ...focus(), ...cut("cut", "k"), dispatch(rec({selection: sel([[p(3), p(3)]])})), ...focus(), mark("-- the empty line"), ...cut("cut", "e")],
        {cutLast: $("k"), cutLastClip: $("kClip"), cutEmpty: $("e"), cutEmptyClip: $("eClip"), log: $("log")}, extra)
    }
    F(B("handlers.copy.B3", "doPaste.B1"), "K.linewise.crossView",
      [L(), st("a", op("view.create", {doc: vr.doc("alpha\nbeta"), selection: {anchor: p(1)}})), st("v", op("view.create", {doc: vr.doc("x\ny"), selection: {anchor: p(2)}, extensions: [trLog(["sel", "userEvent", "doc"])]})),
       adv(100), op("view.focus", {view: $("a")}), adv(20), idle(), op("view.observerFlush", {view: $("a")}),
       st("cData", dt({})), st("c", op("event.fire", {view: $("a"), type: "copy", class: "ClipboardEvent", init: rec({bubbles: true, cancelable: true, clipboardData: $("cData")})})),
       mark("-- pasted in the other view"), pasteData("cData"),
       op("view.dispatch", {view: $("a"), specs: [{selection: {anchor: 0, head: p(2)}}]}), op("view.focus", {view: $("a")}), adv(20), idle(), op("view.observerFlush", {view: $("a")}),
       st("rData", dt({})), op("event.fire", {view: $("a"), type: "copy", class: "ClipboardEvent", init: rec({bubbles: true, cancelable: true, clipboardData: $("rData")})}),
       dispatch({selection: {anchor: p(2)}}), mark("-- after a range copy in the first view, the line-wise data pasted again"), pasteData("cData"),
       st("cClip", op("clip.read", {data: $("cData")}))],
      {copied: $("c"), clip: $("cClip"), log: $("log")}, extra)
    F(B("doPaste.B6", "copiedRange.B3", "copiedRange.B2"), "K.linewise.crlfSeparator",
      [...mountDoc(vr == ASCII ? "p\r\nq\r\nr" : "\u{1D400}\r\nq\r\nr", [op("ext.lineSeparator", {sep: "\r\n"}), multi()], sel([[0, 0], [p(2), p(2)]])),
       ...focus(), ...cut("copy", "c"), dispatch(rec({selection: sel([[p(4), p(4)]])})), mark("-- the copied data pasted"), pasteData("cData"), st("lines1", op("view.lineTexts", {view: V})),
       dispatch(rec({selection: sel([[0, 0]])})), mark("-- a text with a LF"), st("pv2", clipEv("paste", dt({"text/plain": "a\nb"}))), st("lines2", op("view.lineTexts", {view: V}))],
      {copy: $("c"), copyClip: $("cClip"), log: $("log"), lines1: $("lines1"), lines2: $("lines2")}, extra)
    const filtered = (bs: string[], note: string, exts: any[], selection: any, type: string) =>
      F(B(...bs), "K.filter", [L("flog"), ...mountDoc(doc, exts, selection), ...focus(), ...cut(type, "c")], {result: $("c"), clipboard: $("cClip"), filters: $("flog"), log: $("log")}, {...extra, note})
    filtered(["textFilter.B1", "copiedRange.B3"], "two filters", [op("ext.clipFilter", {facet: "output", log: $("flog"), name: "wrap", transform: "wrap"}),
      op("ext.clipFilter", {facet: "output", log: $("flog"), name: "bar", transform: "bar"})], sel([[0, p(3)]]), "copy")
    filtered(["handlers.copy.B2"], "a filter emptying a range's text, cut", [op("ext.clipFilter", {facet: "output", log: $("flog"), name: "empty", transform: "empty"})], sel([[0, p(3)]]), "cut")
    filtered(["handlers.copy.B2", "copiedRange.B2"], "a filter emptying a line-wise text, cut", [op("ext.clipFilter", {facet: "output", log: $("flog"), name: "empty", transform: "empty"})], sel([[p(1), p(1)]]), "cut")
    filtered(["handlers.copy.B4"], "read-only cut", [op("ext.readOnly")], sel([[0, p(3)]]), "cut")
  }

  // ===== D. drag and drop (input.ts:710-785)
  for (const vr of VARIANTS) {
    const p = vr.p, doc = vr.doc(PD), extra = {variant: vr.name}
    const dsRead = (as: string) => [st(as + "Clip", op("clip.read", {data: $(as + "Data")})), st(as + "Dragged", read(["draggedRange"]))]
    const ds = (as: string, target?: any) => [st(as + "Data", dt()), st(as, dragEv("dragstart", $(as + "Data"), undefined, {}, target)), ...dsRead(as)]
    F(B("handlers.dragstart.B1", "handlers.dragstart.B2", "handlers.dragstart.B3", "handlers.dragend.B1"), "D.dragstart",
      [...mountDoc(doc, [], sel([[5, 1].map(p)])), ...ds("d"), st("sel", op("view.selectionFull", {view: V})), mark("-- dragend"), st("e", dragEv("dragend")), st("after", read(["draggedContent"]))],
      {prevented: $("d"), clip: $("dClip"), dragged: $("dDragged"), dragendPrevented: $("e"), afterDragend: $("after"), log: $("log")}, extra)
    F(B("handlers.dragstart.B3", "textFilter.B1"), "D.dragstart.filtered",
      [L("flog"), ...mountDoc(doc, [op("ext.clipFilter", {facet: "output", log: $("flog"), name: "upper", transform: "upper"})], sel([[1, 5].map(p)])), ...ds("d")],
      {clip: $("dClip"), filters: $("flog")}, extra)
    F(B("handlers.dragstart.B2"), "D.dragstart.noDataTransfer",
      [...mountDoc(doc, [], sel([[1, 5].map(p)])), st("d", dragEv("dragstart")), st("r", read(["draggedRange"]))], {prevented: $("d"), dragged: $("r")}, extra)
    const dw = op("ext.widgets", {specs: [{from: p(9), to: p(10), name: "dw1", ignore: "none", draggable: true}, {from: p(11), to: p(12), name: "dw2", ignore: "all", draggable: true}]})
    for (const [note, ranges, w, bs] of [["widget outside the selection", [[0, 2]], ".w-dw1", ["handlers.dragstart.B1"]], ["widget inside the selection", [[8, 13]], ".w-dw1", ["handlers.dragstart.B1"]],
      ["widget touching the selection", [[6, 9]], ".w-dw1", ["handlers.dragstart.B1"]], ["widget ignoring events", [[0, 2]], ".w-dw2", ["eventBelongsToEditor.B4"]]] as [string, number[][], string, string[]][])
      F(B(...bs), "D.dragstart.widget", [...mountDoc(doc, [dw], sel(ranges.map(r => r.map(p)))), ...ds("d", {selector: w})],
        {prevented: $("d"), clip: $("dClip"), dragged: $("dDragged")}, {...extra, note})
    // drops
    const fromRange = (from: number, to: number) => [dispatch(rec({selection: sel([[p(from), p(to)]])})), dragEv("dragstart", dt())]
    const drop = (bs: string[], note: string, setup: any[], data: any, pos: number, mods: any = {}, ext: any[] = [], platform?: string) =>
      F(B(...bs), "D.drop", [...mountDoc(doc, ext), ...setup, mark("-- drop"), st("pv", dragEv("drop", data, dropAt(p(pos)), mods)), st("r", read(["draggedContent"])), st("f", op("view.hasFocus", {view: V}))],
        {prevented: $("pv"), log: $("log"), dragged: $("r"), focused: $("f")}, {...extra, note, ...(platform ? {platform} : {})})
    drop(["dropText.B2", "dropText.B4", "handlers.drop.B5"], "external text", [], dt({"Text": "XY"}), 9)
    drop(["handlers.drop.B5"], "text/plain only", [], dt({"text/plain": "XY"}), 9)
    drop(["handlers.drop.B5"], "empty text", [], dt({}), 9)
    drop(["handlers.drop.B1"], "no DataTransfer", [], undefined, 9)
    drop(["handlers.drop.B2"], "read-only", [], dt({"Text": "XY"}), 9, {}, [op("ext.readOnly")])
    drop(["dropText.B1"], "a filter emptying the text", fromRange(1, 3), dt({"Text": "XY"}), 9, {}, [op("ext.clipFilter", {facet: "input", log: $("log"), name: "empty", transform: "empty"})])
    drop(["dropText.B1", "textFilter.B1"], "a filter doubling the text", [], dt({"Text": "xy"}), 9, {}, [op("ext.clipFilter", {facet: "input", log: $("log"), name: "double", transform: "double"})])
    drop(["dropText.B3", "dropText.B4", "dragMovesSelection.B2"], "move forward", fromRange(1, 3), dt({"Text": "ne"}), 9)
    drop(["dropText.B3", "dropText.B4"], "move backward", fromRange(9, 12), dt({"Text": "hre"}), 1)
    drop(["dropText.B3", "dropText.B4"], "move into itself", fromRange(8, 13), dt({"Text": "three"}), 10)
    for (const platform of ["linux", "mac"]) {
      drop(["dragMovesSelection.B2", "dropText.B3"], "Ctrl held", fromRange(1, 3), dt({"Text": "ne"}), 9, {ctrlKey: true}, [], platform)
      drop(["dragMovesSelection.B2", "dropText.B3"], "Alt held", fromRange(1, 3), dt({"Text": "ne"}), 9, {altKey: true}, [], platform)
    }
    drop(["dragMovesSelection.B1"], "facet: copy", fromRange(1, 3), dt({"Text": "ne"}), 9, {}, [op("ext.predicate", {facet: "dragMovesSelection", log: $("log"), name: "never", rule: false})])
    drop(["dragMovesSelection.B1"], "facet: move with Ctrl and Alt", fromRange(1, 3), dt({"Text": "ne"}), 9, {ctrlKey: true, altKey: true},
      [op("ext.predicate", {facet: "dragMovesSelection", log: $("log"), name: "always", rule: true})])
    drop(["handlers.dragend.B1", "dropText.B3"], "after dragend", [...fromRange(1, 3), dragEv("dragend")], dt({"Text": "ne"}), 9)
    drop(["dropText.B4"], "astral text", [], dt({"Text": "\u{1F600}"}), 9)
    drop(["dropText.B4"], "CRLF text", [], dt({"Text": "a\r\nb"}), 9)
    // files: read asynchronously; the between ops let the reads finish
    const files = (bs: string[], note: string, fs: {name: string, text: string}[], ext: any[] = []) =>
      F(B(...bs), "D.files", [...mountDoc(doc, ext), st("data", op("clip.files", {files: fs})), st("pv", dragEv("drop", $("data"), dropAt(p(9)))), st("sync", copy()),
        idle(), idle(), idle(), idle()], {prevented: $("pv"), sync: $("sync"), log: $("log")}, {...extra, note})
    files(["handlers.drop.B3"], "one file", [{name: "a.txt", text: "F1\nline"}])
    files(["handlers.drop.B3"], "two files", [{name: "a.txt", text: "A"}, {name: "b.txt", text: "B"}])
    files(["handlers.drop.B4"], "a binary file among three", [{name: "a.txt", text: "A"}, {name: "b.bin", text: "x\u0001\u0002y"}, {name: "c.txt", text: "C"}])
    files(["handlers.drop.B4"], "control characters not consecutive", [{name: "c.txt", text: "x\u0001y\u0002"}])
    files(["handlers.drop.B4"], "tab, LF and CR", [{name: "c.txt", text: "x\t\n\ry"}])
    files(["handlers.drop.B4"], "every file binary", [{name: "z.bin", text: "\u0000\u0000"}])
    files(["handlers.drop.B3"], "line separator CRLF", [{name: "a.txt", text: "A"}, {name: "b.txt", text: "B"}], [op("ext.lineSeparator", {sep: "\r\n"})])
    files(["handlers.drop.B2"], "read-only", [{name: "a.txt", text: "A"}], [op("ext.readOnly")])
    files(["handlers.drop.B3"], "astral file text", [{name: "e.txt", text: "\u{1F600}!"}])
  }
  await b.close()
}
main()
