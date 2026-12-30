// Generator of chunk `tooltip` (ferrum-view), its combination generator (docs/parity/ferrum-view/cards/spec-auditor.md
// "tooltip combination generator"; docs/parity/ferrum-view/plan.md "S4, combinations rollout"; M131 of
// docs/decisions/method.md): programs that each draw several of the features the units of
// mirrors/cm6/view/src/tooltip.ts read (TooltipViewManager, tooltips, tooltipConfig, fixedRange, windowSpace, the
// tooltip plugin with readMeasure, writeMeasure, maybeMeasure, createTooltip and its scroll observer, setLeftStyle,
// showTooltip, showHoverTooltip, HoverTooltipHost with passProp, showHoverTooltipHost, HoverPlugin with checkHover,
// startHover, activateHover, mousemove, mouseleave and watchTooltipLeave, isInTooltip, isOverRange, hoverTooltip and
// its field, activateHover, getTooltip, hasHoverTooltips, closeHoverTooltips, closeHoverTooltip, repositionTooltips),
// at once, on a short document where the drawn features meet near one position (the focal position), then a sequence
// of that part's actions and reads of their results. Each fixture has item_id null and behaviors []: no behavior row
// reads it. It appends to docs/parity/ferrum-view/fixtures/tooltip.jsonl after gen-fix-s2.ts's F0523
// (fixtureWriter(path, false), ids from F0524); oracle/cm6/order.json runs it last in `tooltip`'s list. Run from the
// repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/tooltip/gen-combo.ts
// With COMBO_OUT=<file> it writes a new file there instead (the same ids), for a run with ORACLE_SEED_SALT set that
// must leave fixtures/tooltip.jsonl alone. The section names no known pair for this chunk; at its end the generator
// prints the number of actions recorded as an error, the ids of the programs whose mount threw, of the programs an
// uncaught error ended and of the programs the runner stopped, read from each output.
//
// Each fixture is a program of interp.ts (its header documents every op; ext.lineSeparator, ext.allowMultiple,
// selection.make and ext.decoField are the ops this run added), run in the page of tools/cm6/browser.ts for the
// platform the program draws, each program in a fresh document and realm. The pointer moves only by the between op
// input.mouse, whose x and y are data of the input: the generator takes them from cm6's coordsAtPos of the drawn
// positions in a run of the program's setup that it does not record (`measure`: the same page ops and the same mount,
// then view.coordsAtPos of each boundary within three of the focal position), so a point is where the text was at the
// mount (a later change or scroll moves the text, not the point); each hover action's record repeats coordsAtPos of
// the position it aimed at, at that moment. A between op runs as a step of the program itself (tools/cm6/program.ts
// "Ops between steps"), never in a `try`; the clock advance and the reads after it run inside a `try` (mode
// okValueOrError), as do the mount (mode okOrError) and every other action, so that a step that throws records its
// error and the program goes on. Every read is wrapped in `capture`, so that a read that throws (a parent container
// cm6 removed, a view destroyed) gives an error value and the action's other reads stay. A scroll, a size change of a
// tooltip's content and a window resize are delivered by the browser when the page's event loop turns, so those
// actions end with a settle step (input.mouse to the point the pointer is at, or to the idle point 790, 590 outside
// the editor when it has not moved), then the advance.
//
// Seed: 20261237 (rng of @harness/lib, reseeded by ORACLE_SEED_SALT): each program draws from rng(SEED + its index).
// Count: COUNT (200) programs, F0524 to F0723, checked at the end.
// Draws per program (each independent unless said):
//   platform: linux (0.55), mac (0.1), ios (0.15: tooltipConfig's combine forces position absolute under browser.ios,
//     tooltip.ts:143), safari (0.2: readMeasure's fixed-position test reads browser.safari, tooltip.ts:272);
//   the document: 1 to 4 lines of 0 to 6 characters of one text class (variant): "ascii" (letters and a space), "bmp"
//     (é, 中, ß), "astral" (U+1D400, U+1F600, a), "rtl" (Hebrew and Arabic letters and a space), "combining" (e and
//     U+0301, a), "tab" (a tab among letters), "mixed" (all of them and U+2028, which is no line break unless it is the
//     separator); a line is empty with chance 0.25; a document taller than the editor (0.15): 60 lines "ln ab"
//     appended after the drawn ones;
//   the separator: "\n" (0.45); "\r\n" with EditorState.lineSeparator "\r\n" (0.15); "\r\n" written with no
//     lineSeparator (0.15); a lone "\r" (0.1); U+2028 with EditorState.lineSeparator U+2028 (0.15; the condition: the
//     mixed alphabet then has no U+2028, which would be a break); every break is one position of cm6's document, and
//     an inserted text holds the program's separator string, never another break;
//   the focal position: a code point boundary of the drawn lines; every drawn position is a boundary within three
//     boundaries of the one at or before the focal position, in the document the generator expects at that point (the
//     drawn document with the drawn changes applied, the focal position mapped through them);
//   static tooltips (0.45): one or two showTooltip.of(tooltip) (tooltip.make at a drawn position, end a drawn position
//     at or after it with chance 0.25), and showTooltip.of(null) (0.1); a tooltip list (0.4): tooltipList.make, its
//     field installed, and a first list of one or two tooltips set by an effect after the mount (0.7); each tooltip's
//     create a create.box drawn from a pool of three per program (so two tooltips can share one create), and each
//     list a new array whose members are new tooltips with a pool create or a new create, or null (0.1);
//   a box (create.box): its content a block of 60 by 20, 120 by 40, 200 by 120, 80 by 300 or 700 by 30 px, or text
//     (0.3); methods mount, update, destroy, positioned, each with chance 0.4, logged to one log; offset (0.2) of
//     {5, 3}, {-4, 0} or {2.5, 7}, the program's one shared offset object with chance 0.5 (passProp compares by
//     identity, tooltip.ts:594); overlap true (0.15); resize false (0.15); arrowChild (0.1); a getCoords function over
//     a cell (0.1, static and list tooltips only) holding a rectangle near the anchor or null;
//   a tooltip's options, each with its chance: above (0.3), strictSide (0.15), arrow (0.25), clip false (0.15);
//   hover tooltips (0.6): one hoverTooltip (0.75) or two, each a source.make answering "one" (with a range of two
//     drawn positions with chance 0.5), "many" (two tips), "value" (one array of one or two tooltip.make made once, or
//     null), "deferred" (a thenable that deferred.resolve and deferred.reject settle) or "promise", each tip a box
//     with drawn options, its pos absent (the call's pos) or a drawn position (0.2), an end at or after a drawn pos with
//     chance 0.25 (the condition: an end only beside a drawn pos, so that it is never before the tooltip's pos); options
//     hoverTime absent, 0, 10 or 50; hideOnChange true or "touch" (0.25); hideOn (0.2, fn.hideOn, for every tooltip
//     or for a drawn position);
//   the configuration (0.55): tooltips({position, parent, tooltipSpace}) with position "absolute" (0.3), parent
//     (0.3, a page.container appended to the body, positioned at left 20px, top 420px, 400 by 120 px, transformed by
//     scale(1.25) with origin 0 0 with chance 0.3), tooltipSpace (0.3, fn.space over a cell holding one of four
//     rectangles); inside a compartment (0.5) that a reconfigure action replaces (a draw there that first needs the
//     container or the space cell builds it inside that action);
//   the editor's theme, in a compartment: a height of 60, 120 or 300 px with the scroller's overflow auto (0.5); a
//     width of 160 px (0.15); a transform scale(1.5) or translate(5px, 7px) with origin 0 0 (0.15; the tooltip's
//     offsetParent is then the editor, readMeasure's fallback to absolute, tooltip.ts:283); dark (0.1);
//   other extensions, each with its chance: allowMultipleSelections (0.5); exceptionSink (0.9); dir "rtl" on the
//     content (0.15, writeMeasure and startHover read the direction, tooltip.ts:337, :685); lineWrapping (0.25); a
//     scrollMargins of top 20 and bottom 10 px (0.15, getCoveredMargins, tooltip.ts:301); a line class "big" given
//     font-size 24px by a theme, on the focal line (0.15); updateLog (0.2); decorations that follow the document
//     (0.35, ext.decoField, Q188): 0 to 2 inline point widgets (side 1 or -1), 0 or 1 inline replaced range with a
//     widget (0.5) or without, 0 or 1 mark of class mk, 0 or 1 block widget at the focal line's start (side -1) or end
//     (side 1), a block replace of the focal line (0.1; the condition: the line is not empty);
//   the page, each with its chance: ResizeObserver removed (0.1); IntersectionObserver removed (0.1); the root styled
//     scrollbar-gutter stable with margins 0 10px (0.1, fixedRange, tooltip.ts:124-134); a 2000 px spacer under the
//     editor so the window scrolls (0.15); the body transformed by translateX(0px) (0.06, the body as the fixed node's
//     offsetParent, tooltip.ts:283);
//   the selection: one range, or 1 to 3 with allowMultipleSelections, a cursor with chance 0.5, its main index drawn,
//     dispatched after the mount;
//   the actions: 2 to 6 (a destroy is drawn only as the last action), each one of change (a dispatched change of a
//     drawn range and 0 to 3 characters of the class, the program's separator with chance 0.25, a selection with
//     chance 0.3), select, list (a new list set by the effect, when there is a list), hover (the pointer moved to a
//     point at a drawn position: 1 px after or before its left edge, 6 px below its bottom, 8 px above its top or 14 px
//     right of its right edge; then the clock advanced 0, 20, 60, 320 or 400 ms), leave (the pointer moved to 700,
//     500, outside the editor), activate (activateHover at a drawn position, side -1 or 1, one hover extension given
//     with chance 0.5, until docChanged, selection or never with chance 0.5), close (closeHoverTooltips or
//     closeHoverTooltip of one extension), reposition (repositionTooltips), scroll (the scroller's scrollTop 0, 30 or
//     500, or the window scrolled to 0 or 300), resize (the window resized to 500 by 300, 1000 by 700 or 800 by 600),
//     reconfigure (the configuration's compartment or the theme's given a new draw), size (the first tooltip node's
//     content set to a drawn size; drawn only in a program with static, list or hover tooltips), space (the space cell set to another rectangle, then repositionTooltips), coords
//     (a getCoords cell set to another rectangle or null, then repositionTooltips), settle (deferred.resolve or
//     deferred.reject of the first or second call of a deferred source, the value a new tooltip, a list or null),
//     scrollIntoView (EditorView.scrollIntoView of a drawn position), advance (16, 50, 300 or 1000 ms), destroy.
// Each action's record: its kind (a label); after the clock advance (0, 16 or 100 ms when the action draws none): the
// tooltip nodes' styles in the editor and, with a parent, in its container (tooltips.styles), their rectangles, each
// hover extension's active tooltips, hasHoverTooltips, getTooltip of the first static tooltip, the log of the boxes'
// methods and every call log taken since the last read, and the document's length.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: empty lines, an empty document, showTooltip.of(null), a list of no tooltip or of nulls, a hover source
//     answering null or an empty value, an empty compartment, empty inserted text;
//   single element / many: one or two static tooltips, one or two list tooltips, one or two hover extensions, one or
//     two tips per source, one to three ranges, two to six actions;
//   equal and duplicate elements: two tooltips sharing a create, one offset object shared by hosted views and equal
//     distinct ones, a hover value answering the same array at every call, ranges drawn at the same position;
//   adjacent, overlapping, nested: tooltips, hover ranges, widgets, replaced ranges and selections drawn within three
//     boundaries of one position, so they touch, overlap or nest (overlap avoidance, tooltip.ts:358);
//   unsorted input: ranges with anchor after head, a main index other than the first, a list reordered by a new draw;
//   boundaries: the document's start and end, line starts and ends, a pointer just outside a character, a tooltip
//     taller or wider than its space, a space edge at the anchor, the viewport's edges in a tall document;
//   consumer and extreme values: hoverTime 0 and 10 of gen.ts, hideOn of lsp-client (mirrors/cm6/lsp-client/src/
//     hover.ts:15), clip false with getCoords as lint's, offsets of gen.ts, scales 1.25 and 1.5;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the variants and separators above;
//   100 times the typical size: not applicable (the generator crosses features on short documents where they meet; the
//     tall document is 60 lines).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng} from "@harness/lib"

const FIXTURES = process.env.COMBO_OUT || "docs/parity/ferrum-view/fixtures/tooltip.jsonl"
const SEED = 20261237
const FIRST_ID = 524
const COUNT = 200

// --- program builders
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const adv = (ms: number) => op("clock.advance", {ms})
const rec = (o: any) => op("record", {of: o})
const lst = (xs: any[]) => op("list", {of: xs})
const label = (text: string) => op("label", {text})
const cap = (e: any) => op("capture", {do: e})
const theme = (spec: any, dark?: boolean) => op("ext.theme", {spec, ...(dark !== undefined ? {dark} : {})})
const move = (x: number, y: number) => op("input.mouse", {type: "mouseMoved", x, y, button: "none"})
const IDLE: [number, number] = [790, 590]
const OUTSIDE: [number, number] = [700, 500]

const CLASSES: Record<string, string[]> = {
  ascii: ["a", "b", "x", " "],
  bmp: ["é", "中", "ß", "a"],
  astral: ["\u{1D400}", "\u{1F600}", "a"],
  rtl: ["\u05D0", "\u05D1", "\u0628", " "],
  combining: ["e", "\u0301", "a"],
  tab: ["\t", "a", "b"],
}
CLASSES.mixed = [...new Set(Object.values(CLASSES).flat()), "\u2028"]
const VARIANTS = Object.keys(CLASSES)

type Sep = {kind: string, written: string, facet?: string}
const SEPS: [number, Sep][] = [
  [0.45, {kind: "lf", written: "\n"}],
  [0.15, {kind: "crlf-facet", written: "\r\n", facet: "\r\n"}],
  [0.15, {kind: "crlf-text", written: "\r\n"}],
  [0.1, {kind: "cr", written: "\r"}],
  [0.15, {kind: "u2028sep", written: "\u2028", facet: "\u2028"}],
]
const SIZES: [number, number][] = [[60, 20], [120, 40], [200, 120], [80, 300], [700, 30]]
const OFFSETS = [{x: 5, y: 3}, {x: -4, y: 0}, {x: 2.5, y: 7}]
const SPACES = [{left: 0, top: 0, right: 800, bottom: 600}, {left: 20.3, top: 10, right: 300.7, bottom: 200},
  {left: 0, top: 0, right: 100, bottom: 600}, {left: 0, top: 60, right: 800, bottom: 130}]

/** The code point boundaries of a document as cm6 holds it (breaks normalized to one "\n", one position each). */
function boundsOf(cur: string) {
  const b: number[] = []
  let at = 0
  for (const ch of cur) { b.push(at); at += ch.length }
  b.push(at)
  return b
}

/** A program's draws: `setup` builds the steps up to the selection, `finish` (after the measure) the actions. */
function program(index: number) {
  const R = rng(SEED + index)
  const pd = R.next()
  const platform = pd < 0.55 ? "linux" : pd < 0.65 ? "mac" : pd < 0.8 ? "ios" : "safari"
  const variant = R.pick(VARIANTS)
  let sd = R.next(), sep: Sep = SEPS[SEPS.length - 1][1]
  for (const [w, s] of SEPS) { if (sd < w) { sep = s; break } sd -= w }
  const alphabet = CLASSES[variant].filter(c => !(sep.kind == "u2028sep" && c == "\u2028"))
  const word = (max: number) => { let s = ""; const n = R.int(max + 1); for (let j = 0; j < n; j++) s += R.pick(alphabet); return s }
  const lines: string[] = []
  const nLines = 1 + R.int(4)
  for (let i = 0; i < nLines; i++) lines.push(R.chance(0.25) ? "" : word(6))
  const tall = R.chance(0.15)
  if (tall) for (let i = 0; i < 60; i++) lines.push("ln ab")
  const doc = lines.join(sep.written)
  // the document as the generator expects cm6 to hold it, and the focal position in it
  let cur = lines.join("\n")
  let focal: number
  { const b = boundsOf(lines.slice(0, nLines).join("\n")); focal = b[R.int(b.length)] }
  const nearIdx = () => {
    const b = boundsOf(cur)
    let k = 0
    while (k + 1 < b.length && b[k + 1] <= focal) k++
    return {b, k}
  }
  const near = () => { const {b, k} = nearIdx(); return b[Math.min(b.length - 1, Math.max(0, k - 3 + R.int(7)))] }
  const pair = (): [number, number] => {
    const b = boundsOf(cur)
    let a = near(), h = near()
    if (a == h && b.length > 1) { const k = b.indexOf(a); h = b[k + 1 < b.length ? k + 1 : k - 1] }
    return [a, h]
  }
  const sorted = (x: [number, number]): [number, number] => x[0] <= x[1] ? x : [x[1], x[0]]
  const focalLine = cur.slice(0, focal).split("\n").length - 1
  const lineStart = cur.split("\n").slice(0, focalLine).reduce((s, l) => s + l.length + 1, 0)
  const lineEnd = lineStart + cur.split("\n")[focalLine].length
  const atMount = nearIdx()
  const measured = atMount.b.slice(Math.max(0, atMount.k - 3), atMount.k + 4)

  const feats: string[] = []
  const logs: string[] = ["log"]   // call logs read (and emptied) after each action
  const pre: any[] = [st("errs", op("page.errors")), st("log", lst([])), st("exc", lst([]))]
  // where a draw puts the steps that build what it needs (a create of the pool, a getCoords cell): the setup's steps,
  // then, once the actions are drawn, the steps of the action that first needs it
  let sink: any[] = pre
  const page: any[] = []
  const ext: any[] = []
  if (sep.facet) ext.push(op("ext.lineSeparator", {sep: sep.facet}))
  const multi = R.chance(0.5)
  if (multi) { ext.push(op("ext.allowMultiple")); feats.push("allowMultiple") }
  if (R.chance(0.9)) { ext.push(op("ext.exceptionSink", {log: $("exc")})); feats.push("exceptionSink") }
  if (R.chance(0.15)) { ext.push(op("ext.contentAttributes", {attrs: {dir: "rtl"}})); feats.push("rtl") }
  if (R.chance(0.25)) { ext.push(op("ext.lineWrapping")); feats.push("lineWrapping") }
  if (R.chance(0.15)) { ext.push(op("ext.scrollMargins", {margins: {top: 20, bottom: 10}})); feats.push("scrollMargins") }
  if (R.chance(0.2)) { pre.push(st("upd", lst([]))); ext.push(op("ext.updateLog", {log: $("upd")})); logs.push("upd"); feats.push("updateLog") }
  const decoRanges: any[] = []
  if (R.chance(0.15)) { decoRanges.push(["line", lineStart, "big"]); ext.push(theme({".big": {fontSize: "24px"}})); feats.push("bigLine") }
  if (R.chance(0.35)) {
    const nW = R.int(3)
    for (let i = 0; i < nW; i++) decoRanges.push(["widget", near(), R.chance(0.5) ? 1 : -1, "W" + i])
    if (R.chance(0.5) && cur.length) { const [f, t] = sorted(pair()); if (f < t) decoRanges.push(["replace", f, t, R.chance(0.5) ? "R" : null, false]) }
    if (R.chance(0.5) && cur.length) { const [f, t] = sorted(pair()); if (f < t) decoRanges.push(["mark", f, t, "mk"]) }
    if (R.chance(0.4)) decoRanges.push(R.chance(0.5) ? ["block", lineStart, -1, "B"] : ["block", lineEnd, 1, "B"])
    if (R.chance(0.1) && lineEnd > lineStart) decoRanges.push(["replace", lineStart, lineEnd, "BR", true])
    feats.push("decorations")
  }
  if (decoRanges.length) ext.push(op("ext.decoField", {ranges: decoRanges}))
  // the page
  if (R.chance(0.1)) { page.push(op("page.removeGlobal", {name: "ResizeObserver"})); feats.push("noResizeObserver") }
  if (R.chance(0.1)) { page.push(op("page.removeGlobal", {name: "IntersectionObserver"})); feats.push("noIntersectionObserver") }
  if (R.chance(0.1)) { page.push(op("page.rootStyle", {css: "scrollbar-gutter: stable; margin: 0 10px"})); feats.push("rootGutter") }
  if (R.chance(0.15)) { page.push(op("page.spacer", {height: 2000})); feats.push("spacer") }
  if (R.chance(0.06)) { page.push(op("page.bodyStyle", {css: "transform: translateX(0px)"})); feats.push("bodyTransform") }

  // boxes: the creates
  // the shared offset object, drawn once and built (into `sink`) by the first box that takes it
  const offValue = R.pick(OFFSETS)
  let sharedOffset = false
  let nBox = 0
  const coordCells: string[] = []
  const box = (prefix: string, allowCoords: boolean) => {
    const name = prefix + (nBox++)
    const a: any = {name}
    if (R.chance(0.3)) a.text = R.pick(["tip", "\u05D0\u05D1 tip", "\u{1D400}x"])
    else { const [w, h] = R.pick(SIZES); a.width = w; a.height = h }
    const methods = ["mount", "update", "destroy", "positioned"].filter(() => R.chance(0.4))
    if (methods.length) { a.methods = methods; a.log = $("log") }
    if (R.chance(0.3)) { a.counter = op("cell.make", {value: 0}) }
    if (R.chance(0.2)) { if (R.chance(0.5)) { if (!sharedOffset) sink.push(st("off", op("let", {value: offValue}))); a.offset = $("off"); sharedOffset = true } else a.offset = R.pick(OFFSETS) }
    if (R.chance(0.15)) a.overlap = true
    if (R.chance(0.15)) a.resize = false
    if (R.chance(0.1)) a.arrowChild = true
    if (allowCoords && R.chance(0.1)) {
      const cell = "cc" + coordCells.length, calls = cell + "calls"
      coordCells.push(cell); logs.push(calls)
      sink.push(st(cell, op("cell.make", {value: R.chance(0.2) ? null : {left: 30, right: 40, top: 30, bottom: 45}})), st(calls, lst([])))
      a.getCoords = op("fn.coords", {cell: $(cell), calls: $(calls)})
    }
    return op("create.box", a)
  }
  const tipOptions = () => {
    const o: any = {}
    if (R.chance(0.3)) o.above = true
    if (R.chance(0.15)) o.strictSide = true
    if (R.chance(0.25)) o.arrow = true
    if (R.chance(0.15)) o.clip = false
    return Object.keys(o).length ? o : undefined
  }
  // the pool of creates static and list tooltips draw from
  const pool: string[] = []
  const poolCreate = () => {
    if (pool.length < 3 && (pool.length == 0 || R.chance(0.5))) { const n = "cr" + pool.length; const b = box("t", true); sink.push(st(n, b)); pool.push(n); return $(n) }
    return $(R.pick(pool))
  }
  const newTip = (create: any) => {
    const pos = near(), opts = tipOptions()
    const a: any = {pos, create}
    if (R.chance(0.25)) { let e = near(); if (e < pos) e = pos; a.end = e }
    if (opts) a.options = opts
    return op("tooltip.make", a)
  }
  const statics: string[] = []
  if (R.chance(0.45)) {
    const n = 1 + R.int(2)
    for (let i = 0; i < n; i++) { const t = "st" + i; pre.push(st(t, newTip(poolCreate()))); statics.push(t); ext.push(op("ext.showTooltip", {tooltip: $(t)})) }
    feats.push("static")
  }
  if (R.chance(0.1)) { ext.push(op("ext.showTooltip", {tooltip: null})); feats.push("showNull") }
  const list = R.chance(0.4)
  const newList = () => {
    const n = R.int(3), xs: any[] = []
    for (let i = 0; i < n; i++) xs.push(R.chance(0.1) ? null : newTip(R.chance(0.7) ? poolCreate() : box("n", true)))
    return lst(xs)
  }
  if (list) { pre.push(st("tl", op("tooltipList.make"))); ext.push(op("tooltipList.ext", {of: $("tl")})); feats.push("list") }
  // hover tooltips
  const hovers: {ext: string, src: string, deferred: boolean}[] = []
  if (R.chance(0.6)) {
    const n = R.chance(0.75) ? 1 : 2
    for (let i = 0; i < n; i++) {
      const calls = "hcalls" + i, src = "src" + i, e = "hx" + i
      logs.push(calls)
      const answer = R.pick(["one", "one", "many", "value", "deferred", "promise"])
      const tipSpec = () => {
        const t: any = {create: box("h", false)}
        if (R.chance(0.2)) t.pos = near()
        if (t.pos !== undefined && R.chance(0.25)) t.end = Math.max(near(), t.pos)
        const o = tipOptions(); if (o) t.options = o
        return t
      }
      const s: any = {calls: $(calls), answer}
      if (answer == "one") { s.tips = [tipSpec()]; if (R.chance(0.5)) s.range = sorted(pair()) }
      else if (answer == "many") s.tips = [tipSpec(), tipSpec()]
      else if (answer == "value") s.value = R.chance(0.15) ? null : lst(Array.from({length: 1 + R.int(2)}, () => newTip(box("hv", false))))
      else if (answer == "promise") s.tips = [tipSpec()]
      pre.push(st(calls, lst([])), st(src, op("source.make", s)))
      const options: any = {}
      const ht = R.pick([undefined, 0, 10, 50]); if (ht !== undefined) options.hoverTime = ht
      if (R.chance(0.25)) options.hideOnChange = R.pick([true, "touch"])
      const h: any = {source: $(src)}
      if (Object.keys(options).length) h.options = options
      if (R.chance(0.2)) {
        const hc = "hide" + i; logs.push(hc); pre.push(st(hc, lst([])))
        h.hideOn = R.chance(0.5) ? op("fn.hideOn", {calls: $(hc)}) : op("fn.hideOn", {calls: $(hc), pos: near()})
      }
      pre.push(st(e, op("ext.hoverTooltip", h)))
      ext.push($(e))
      hovers.push({ext: e, src, deferred: answer == "deferred"})
    }
    feats.push("hover" + hovers.length)
  }
  // the configuration
  let container = false, spaceCell = false
  // `into` takes the steps that build a container or a space cell the first time a draw needs one
  const drawConfig = (into: {page: any[], pre: any[]}) => {
    const c: any = {}
    if (R.chance(0.3)) c.position = "absolute"
    if (R.chance(0.3)) {
      if (!container) {
        const style = "position: absolute; left: 20px; top: 420px; width: 400px; height: 120px" + (R.chance(0.3) ? "; transform: scale(1.25); transform-origin: 0 0" : "")
        into.page.push(st("ctr", op("page.container", {style}))); container = true
      }
      c.parent = $("ctr")
    }
    if (R.chance(0.3)) {
      if (!spaceCell) { into.pre.push(st("space", op("cell.make", {value: R.pick(SPACES)})), st("spcalls", lst([]))); logs.push("spcalls"); spaceCell = true }
      c.tooltipSpace = op("fn.space", {cell: $("space"), calls: $("spcalls")})
    }
    return op("ext.tooltips", {config: rec(c)})
  }
  let cfgComp = false
  if (R.chance(0.55)) {
    const cfg = drawConfig({page, pre})
    if (R.chance(0.5)) { pre.push(st("cfgc", op("compartment.make"))); ext.push(op("compartment.of", {comp: $("cfgc"), ext: cfg})); cfgComp = true }
    else ext.push(cfg)
    feats.push("config")
  }
  const drawTheme = () => {
    const spec: any = {}, root: any = {}
    if (R.chance(0.5)) { root.height = R.pick(["60px", "120px", "300px"]); spec[".cm-scroller"] = {overflow: "auto"} }
    if (R.chance(0.15)) root.width = "160px"
    if (R.chance(0.15)) { root.transform = R.pick(["scale(1.5)", "translate(5px, 7px)"]); root.transformOrigin = "0 0" }
    if (Object.keys(root).length) spec["&"] = root
    return theme(spec, R.chance(0.1) ? true : undefined)
  }
  pre.push(st("thc", op("compartment.make")))
  ext.push(op("compartment.of", {comp: $("thc"), ext: drawTheme()}))
  // the selection
  const selection = (cursorChance: number) => {
    const n = multi ? 1 + R.int(3) : 1, rs: any[] = []
    for (let i = 0; i < n; i++) { if (R.chance(cursorChance)) { const x = near(); rs.push([x, x]) } else rs.push(R.chance(0.5) ? pair() : sorted(pair()).reverse()) }
    return op("selection.make", {ranges: rs, main: R.int(n)})
  }
  // drawn before the setup's steps are put together: the first list may add creates to `pre`
  const firstSel = selection(0.5)
  const firstList = list && R.chance(0.7) ? newList() : null
  const setup: any[] = [...pre, ...page,
    st("m", op("try", {steps: [st("v", op("view.mount", {doc, extensions: ext}))], mode: "okOrError"})), adv(100)]
  setup.push(st("s0", op("try", {steps: [op("view.dispatch", {view: V, spec: rec({selection: firstSel})})], mode: "okOrError"})))
  if (firstList) setup.push(st("l0", op("try", {steps: [op("view.dispatch", {view: V, spec: rec({effects: op("tooltipList.effect", {of: $("tl"), tooltips: firstList})})})], mode: "okOrError"})))
  setup.push(adv(100))

  /** The actions, drawn after the measure gave the coordinates of the measured positions (or null). */
  const finish = (coords: Record<number, any> | null) => {
    const steps: any[] = [...setup]
    const reads = () => {
      const r: any = {styles: cap(op("tooltips.styles", {view: V})), rects: cap(op("tooltips.rects", {view: V}))}
      if (container) r.parentStyles = cap(op("tooltips.styles", {view: V, root: $("ctr")}))
      hovers.forEach((h, i) => { r["active" + i] = cap(op("hover.active", {view: V, ext: $(h.ext)})) })
      if (hovers.length) r.has = cap(op("hasHoverTooltips", {view: V}))
      if (statics.length) r.getTooltip = cap(op("getTooltip", {view: V, tooltip: $(statics[0])}))
      for (const l of logs) r[l] = cap(op("log.take", {of: $(l)}))
      r.exc = cap(op("log.take", {of: $("exc")}))
      r.length = cap(op("view.docLength", {view: V}))
      return r
    }
    steps.push(st("init", rec({mount: $("m"), sel: $("s0"), ...(firstList ? {list: $("l0")} : {}), ...reads()})))
    const out: any[] = []
    let pointer: [number, number] | null = null
    const nActs = 2 + R.int(5)
    const kinds = ["change", "change", "select", "reposition", "scroll", "resize", "reconfigure", "scrollIntoView", "advance"]
    if (statics.length || list || hovers.length) kinds.push("size")
    if (list) kinds.push("list", "list")
    if (hovers.length) kinds.push("hover", "hover", "hover", "leave", "activate", "activate", "close")
    if (spaceCell) kinds.push("space")
    if (coordCells.length) kinds.push("coords")
    if (hovers.some(h => h.deferred)) kinds.push("settle", "settle")
    const aimAt = (): {pos: number, point: [number, number]} => {
      const pos = R.pick(measured)
      const c = coords?.[pos]
      const how = R.pick(["after", "after", "before", "below", "above", "right"])
      if (!c) return {pos, point: [10, 10]}
      const mid = Math.round((c.top + c.bottom) / 2 * 10) / 10
      const point: [number, number] = how == "after" ? [c.left + 1, mid] : how == "before" ? [c.left - 1, mid]
        : how == "below" ? [c.left + 2, c.bottom + 6] : how == "above" ? [c.left + 2, c.top - 8] : [c.right + 14, mid]
      return {pos, point}
    }
    const settle = () => steps.push(move(...(pointer ?? IDLE)))
    for (let i = 0; i < nActs; i++) {
      const last = i == nActs - 1
      const kind = last && R.chance(0.15) ? "destroy" : R.pick(kinds)
      const r = (x: string) => x + "_" + i
      const inner: any[] = []
      sink = inner
      const entry: any = {}
      const fields: any = {kind: label(kind)}
      let advance: number | null = null
      if (kind == "change") {
        const [f, t] = sorted(pair())
        let ins = word(3)
        if (R.chance(0.25)) ins = ins.slice(0, ins.length >> 1) + sep.written + ins.slice(ins.length >> 1)
        const model = ins.split(sep.written).join("\n")
        const spec: any = {changes: [{from: f, to: t, insert: ins}]}
        const next = cur.slice(0, f) + model + cur.slice(t)
        if (focal >= t) focal += model.length - (t - f); else if (focal > f) focal = f + model.length
        cur = next
        if (R.chance(0.3)) spec.selection = selection(0.6)
        inner.push(op("view.dispatch", {view: V, spec: spec.selection ? rec(spec) : spec}))
      } else if (kind == "select") {
        inner.push(op("view.dispatch", {view: V, spec: rec({selection: selection(0.6)})}))
      } else if (kind == "list") {
        inner.push(op("view.dispatch", {view: V, spec: rec({effects: op("tooltipList.effect", {of: $("tl"), tooltips: newList()})})}))
      } else if (kind == "hover") {
        const {pos, point} = aimAt()
        steps.push(move(...point)); pointer = point
        fields.point = op("list", {of: point})
        fields.aimed = cap(op("view.coordsAtPos", {view: V, pos}))
        advance = R.pick([0, 20, 60, 320, 400])
      } else if (kind == "leave") {
        steps.push(move(...OUTSIDE)); pointer = OUTSIDE
        advance = R.pick([0, 20, 100])
      } else if (kind == "activate") {
        const a: any = {view: V, pos: near(), side: R.chance(0.5) ? 1 : -1}
        if (R.chance(0.5)) a.tooltip = $(R.pick(hovers).ext)
        if (R.chance(0.5)) a.until = R.pick(["docChanged", "selection", "never"])
        inner.push(op("activateHover", a))
      } else if (kind == "close") {
        const e = R.chance(0.5) ? op("effect.closeHoverTooltips") : op("effect.closeHoverTooltip", {ext: $(R.pick(hovers).ext)})
        inner.push(op("view.dispatch", {view: V, spec: rec({effects: e})}))
      } else if (kind == "reposition") {
        inner.push(op("repositionTooltips", {view: V}))
      } else if (kind == "scroll") {
        if (R.chance(0.6)) inner.push(op("view.scrollTop", {view: V, top: R.pick([0, 30, 500])}))
        else inner.push(op("page.scroll", {y: R.pick([0, 300])}))
        steps.push(st(r("a"), op("try", {steps: inner.splice(0), mode: "okOrError"})))
        entry.pre = $(r("a"))
        settle()
        advance = R.pick([16, 100])
      } else if (kind == "resize") {
        const [w, h] = R.pick([[500, 300], [1000, 700], [800, 600]])
        steps.push(op("page.resize", {width: w, height: h}))
        advance = R.pick([16, 60, 100])
      } else if (kind == "reconfigure") {
        if (cfgComp && R.chance(0.6)) inner.push(op("view.dispatch", {view: V, spec: rec({effects: op("effect.reconfigure", {comp: $("cfgc"), ext: R.chance(0.25) ? lst([]) : drawConfig({page: inner, pre: inner})})})}))
        else inner.push(op("view.dispatch", {view: V, spec: rec({effects: op("effect.reconfigure", {comp: $("thc"), ext: R.chance(0.25) ? lst([]) : drawTheme()})})}))
      } else if (kind == "size") {
        const [w, h] = R.pick(SIZES)
        steps.push(st(r("a"), op("try", {steps: [op("tooltips.setSize", {view: V, index: 0, width: w, height: h})], mode: "okOrError"})))
        entry.pre = $(r("a"))
        settle()
        advance = R.pick([16, 60, 100])
      } else if (kind == "space") {
        inner.push(op("cell.set", {cell: $("space"), value: R.pick(SPACES)}), op("repositionTooltips", {view: V}))
      } else if (kind == "coords") {
        inner.push(op("cell.set", {cell: $(R.pick(coordCells)), value: R.pick([null, {left: 50, right: 60, top: 100, bottom: 115}, {left: 590, right: 600, top: 380, bottom: 395}])}),
          op("repositionTooltips", {view: V}))
      } else if (kind == "settle") {
        const h = R.pick(hovers.filter(x => x.deferred)), index = R.int(2)
        if (R.chance(0.75)) {
          const t = R.next(), value = t < 0.5 ? newTip(box("d", false)) : t < 0.8 ? lst([newTip(box("d", false))]) : null
          inner.push(op("deferred.resolve", {source: $(h.src), index, value}))
        } else inner.push(op("deferred.reject", {source: $(h.src), index, message: "no hover"}))
      } else if (kind == "scrollIntoView") {
        inner.push(op("view.dispatch", {view: V, spec: rec({effects: op("effect.scrollIntoView", {pos: near()})})}))
      } else if (kind == "advance") {
        advance = R.pick([16, 50, 300, 1000])
      } else {
        inner.push(op("view.destroy", {view: V}))
      }
      inner.push(adv(advance ?? R.pick([0, 16, 100])))
      inner.push(st(r("r"), rec({...fields, ...reads()})))
      steps.push(st(r("t"), op("try", {steps: inner, mode: "okValueOrError", result: r("r")})))
      entry.act = $(r("t"))
      out.push(entry)
      if (kind == "destroy") break
    }
    steps.push(st("errsEnd", op("copy", {of: $("errs")})))
    const input: any = {steps, out: {init: $("init"), actions: out, errors: $("errsEnd")},
      case: "combo", seed: SEED + index, note: [platform, variant, sep.kind, ...feats].join(" ")}
    if (platform != "linux") input.platform = platform
    return input
  }
  // the measure: the same setup, then coordsAtPos of each measured position
  const measureSteps = [...setup, ...measured.map((pos, k) => st("c" + k, cap(op("view.coordsAtPos", {view: V, pos}))))]
  const measureOut: any = {}
  measured.forEach((_, k) => { measureOut["c" + k] = $("c" + k) })
  return {platform, measure: {steps: measureSteps, out: measureOut, ...(platform != "linux" ? {platform} : {})}, measured, finish}
}

async function main() {
  const t0 = Date.now()
  const b = await openBrowser({crate: "ferrum-view", chunk: "tooltip"})
  const engines: Record<string, any> = {}
  for (const p of ["linux", "mac", "ios", "safari"]) engines[p] = await b.stamp(p as any)
  const write = fixtureWriter(FIXTURES, !!process.env.COMBO_OUT)
  const drafts = Array.from({length: COUNT}, (_, i) => program(i))
  // the measures run at once on the runner's pages; each program's actions are drawn after its own
  const measures = await Promise.all(drafts.map(d => b.run(d.measure, 60000)))
  const outs: Promise<any>[] = []
  const ids: string[] = []
  drafts.forEach((d, i) => {
    const m: any = measures[i]
    let coords: Record<number, any> | null = null
    if (m && m.ok) { coords = {}; d.measured.forEach((pos, k) => { const c = m.ok["c" + k]; coords![pos] = c && c.ok ? c.ok : null }) }
    const input = d.finish(coords)
    input.engine = engines[d.platform]
    const id = "F" + String(FIRST_ID + i).padStart(4, "0")
    const out = b.run(input, 60000)
    write(null as any, [], input, out, id)
    outs.push(out); ids.push(id)
  })
  const all = await Promise.all(outs)
  await b.close()
  let actionErrors = 0
  const mountThrew: string[] = [], ended: string[] = [], stopped: string[] = []
  all.forEach((o: any, i) => {
    if (o && "timeout" in o) { stopped.push(ids[i]); return }
    if (!o || !o.ok) { ended.push(ids[i]); return }
    if (o.ok.init?.mount !== "ok") mountThrew.push(ids[i])
    for (const a of o.ok.actions) for (const k of ["pre", "act"]) if (a[k] && typeof a[k] == "object" && "error" in a[k]) actionErrors++
  })
  console.log(`gen-combo: ${all.length} programs; actions recorded as an error: ${actionErrors}`)
  console.log(`gen-combo: mount threw ${mountThrew.length}: ${mountThrew.join(" ")}`)
  console.log(`gen-combo: ended by an uncaught error ${ended.length}: ${ended.join(" ")}`)
  console.log(`gen-combo: stopped by the runner ${stopped.length}: ${stopped.join(" ")}`)
  console.log(`gen-combo: ${((Date.now() - t0) / 1000).toFixed(1)} s`)
  if (all.length != COUNT) throw new Error(`gen-combo: ${all.length} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
