// Generator of chunk `layer` (ferrum-view), its combination generator (docs/parity/ferrum-view/cards/spec-auditor.md
// "layer combination generator"; docs/parity/ferrum-view/plan.md "S4, combinations rollout"; M131 of
// docs/decisions/method.md): programs that each draw several of the features the units of
// mirrors/cm6/view/src/draw-selection.ts (drawSelection, getDrawSelectionConfig, selectionConfig, configChanged,
// cursorLayer, setBlinkRate, selectionLayer, hideNativeSelection), layer.ts (RectangleMarker with draw, update, adjust,
// eq and forRange, getBase, wrappedLine, rectanglesForRange, sameMarker, LayerView, layerOrder, layer) and
// scrollpastend.ts (the plugin and scrollPastEnd) read, at once, on a short document where the drawn features meet near
// one position (the focal position), then a sequence of that part's actions and reads of their results. Each fixture
// has item_id null and behaviors []: no behavior row reads it. It appends to docs/parity/ferrum-view/fixtures/layer.jsonl
// after gen-fix-s2.ts's F0319 (fixtureWriter(path, false), ids from F0320); oracle/cm6/order.json runs it last in
// `layer`'s list. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/layer/gen-combo.ts
// With COMBO_OUT=<file> it writes a new file there instead (the same ids), for a run with ORACLE_SEED_SALT set that
// must leave fixtures/layer.jsonl alone. At its end the generator prints the ids of the programs that hold the chunk's
// pair (P1), read from each program's input and output, the number of actions recorded as an error, the ids of the
// programs whose mount threw (every later action of such a program records an error too) and the ids of the programs
// the runner stopped:
//   P1 (Q194 of docs/decisions/ferrum-view.md "2026-12-30 · S5 call 1": a line of a larger font moved by a change of
//      the document before the selection layer draws): the program holds the class decoration (a mark or line of class
//      fz, which the theme gives font-size 24px, in the decorations field), and one of its actions of kind change or
//      two, not thrown, with every earlier action that changes the document not thrown, has a change wholly before the
//      start of the line that holds the decoration (its `to` less than that start, in the document the change applies
//      to) whose inserted length differs from its deleted length, so that the line's start moves, while no change of
//      the program has touched the decoration's range (the generator follows it through each change); the action's
//      clock advance is more than 0, so that the measure in which the selection layer draws runs after the change; and
//      the action's read shows the selection layer present with at least one child. The generator also prints the
//      programs of P1 whose moving change inserts or deletes a line break, so that the line moves down or up.
//
// Each fixture is a program of interp.ts (its header documents every op; ext.decorationsField is the op the S4
// combinations run added, decoration.mark and decoration.line the ops of S5's), run in the page of tools/cm6/browser.ts for the platform the program draws, each program in a fresh document
// and realm. The mount and every action run inside a `try` (mode okOrError for the mount, okValueOrError for an
// action), so that a step that throws (a position past the document after a change cm6 refused, a layer read after
// the layer was removed) records its error and the program goes on. A layer draws only when the clock moves (its
// measure runs in an animation frame), so an action ends with a clock advance of 0 (the read then shows what was drawn
// before the action's measure), 16 or 100 ms before its reads. Every layer read is wrapped in `capture`, so that a
// layer the program removed gives an error value and the action's other reads stay.
//
// Seed: 20261236 (rng of @harness/lib, reseeded by ORACLE_SEED_SALT): each program draws from rng(SEED + its index).
// Count: COUNT (200) programs, F0320 to F0519, checked at the end.
// Draws per program (each independent unless said):
//   platform: linux (0.65), ios (0.25: drawMainRange, the cursor layer's and the selection layer's iOS branches read
//     browser.ios, draw-selection.ts:7, :79, :111), gecko (0.1: draw-selection.ts:128 reads browser.gecko and
//     gecko_version, which is 128 in that page, so the branch for 153 is not taken; the measuring code the units call
//     reads browser.gecko); browser.webkit (layer.ts:288) is the engine's, the same in every page;
//   the document: 1 to 4 lines of 0 to 8 characters of one text class (variant): "ascii" (letters and a space), "bmp"
//     (é, 中, ß), "astral" (U+1D400, U+1F600, a), "rtl" (Hebrew and Arabic letters and a space), "combining" (e and
//     U+0301, a), "tab" (a tab among letters), "mixed" (all of them and U+2028, which is no line break unless it is
//     the separator); a line is empty with chance 0.25; a document taller than the editor (0.15): 60 lines "ln ab"
//     appended after the drawn ones;
//   the separator: "\n" (0.45); "\r\n" with EditorState.lineSeparator "\r\n" (0.15); "\r\n" written with no
//     lineSeparator (0.15); a lone "\r" (0.1); U+2028 with EditorState.lineSeparator U+2028 (0.15; the condition: the
//     mixed alphabet then has no U+2028, which would be a break); every break is one position of cm6's document, and
//     an inserted text holds the program's separator string, never another break;
//   the focal position: a character boundary (code point) of the document; every drawn position is a boundary within
//     three boundaries of the one at or before the focal position, in the document the generator expects at that
//     point (the drawn document with the drawn changes applied, the focal position mapped through them); a far
//     position (the document's end) replaces a range's head with chance 0.15 in a tall document;
//   compartments, each holding its drawn content (an action reconfigures one): drawSelection (0.8) with a config
//     drawn per field (cursorBlinkRate absent, 0, 500 or 1200; drawRangeCursor absent, false or true;
//     iosSelectionHandles absent or false), a second drawSelection with its own config (0.2, selectionConfig.combine
//     takes the minimum rate and the or of drawRangeCursor); custom layers (0.35): one or two layer.config values
//     (above drawn, class L0 or L1, update returning true with chance 0.3, updateOnDocViewUpdate false with chance
//     0.25, mount "record" or "zIndex" with chance 0.3, destroy with chance 0.5), each reading its box, which holds a
//     list of 0 to 3 markers, each a client marker (classes KA with update false or true, KB, KC, KN; ids a, b, c) or
//     a RectangleMarker (class r, left 0 or 10, top 0 or 22, width null or 30, height 22), or {throw} (0.1);
//     scrollPastEnd (0.35); the size (0.55): a theme on the editor of height 60, 120 or 200 px (0.6), width 64 or
//     96 px (0.5, so that a wrapped line of the drawn document breaks) and a transform scale(1.5) or scale(2) with
//     origin 0 0 (0.25); lineWrapping (0.3);
//   other extensions, each with its chance: allowMultipleSelections (0.6); exceptionSink (0.85); dir "rtl" on the
//     content (0.15); tabSize 2 or 8 (0.15); the line padding theme (.cm-line padding-left 10.7px, padding-right 7px,
//     text-indent -5.5px or 7px) (0.15); the content padding-top 50px (0.1); a theme giving the focal line's element
//     (.cm-line:nth-child(k), k the focal line's number) font-size 20px (0.15); a toggle (0.1): toggle.make, a mark of
//     class big over two drawn positions with the theme giving .big font-size 20px, switched by an action;
//     decorations that follow the document (0.45, ext.decorationsField, Q188): 0 to 2 inline point widgets (breaks 0
//     or 1, br, hidden, side 1 or -1), 0 or 1 replaced range (with an inline widget with chance 0.5), 0 or 1 block
//     widget at the focal line's start (side -1) or end (side 1) of height 10 or 30, 0 or 1 block replace of the focal
//     line with a block widget of height 30 (0.15); the class decoration (0.5, CLASS_CHANCE: S5, Q194): a mark of
//     class fz (Decoration.mark) over two drawn positions (0.3; condition: a non-empty document), else a line
//     decoration of class fz (Decoration.line) at the start of the line after the focal line (0.5 of all draws;
//     condition: the document has one, else the focal line's; that start can lie further than three boundaries from
//     the focal position) or of the focal line (0.2), with a theme giving .fz
//     font-size 24px, held in the decorations field (with the drawn decorations when they are drawn); a detached view
//     (0.04);
//   the selection: 1 to 3 ranges (a cursor with chance 0.5, assoc -1 or 1 with chance 0.3 each, a range backward with
//     chance 0.5), its main index drawn;
//   the actions: 2 to 6 (a program with the toggle draws no action that changes the document: the toggle's field is not
//     mapped through changes, so a change could leave its mark past the document's end; a destroy is drawn only as
//     the last action; a program with the class decoration and no toggle draws change, change and two twice as
//     often: crossed with changes of the document, Q194), each one of select (a dispatched selection of 1 to 3 ranges),
//     change (a dispatched change of a drawn range and inserted text of the class, the program's separator with chance
//     0.3, a selection with chance 0.3), two (view.dispatchAll of two changes, several transactions in one update; the
//     range of each change of change and two, while no change has touched the class decoration's range, is drawn with
//     chance 0.5 from the last four boundaries before the start of the decoration's line, an insertion with chance
//     0.3, so that the change moves that line: the one draw outside the three boundaries of the focal position), effect (EditorView.scrollIntoView of
//     a drawn position, y drawn), scroll (scrollTop 0, 30 or 2000, then view.requestMeasure), measure
//     (view.requestMeasure), advance (the clock moved 16, 500 or 1300 ms), reconfigure (one compartment's content
//     replaced by a new draw of it, or emptied with chance 0.25; the custom layers' compartment also reorders the
//     same two layer extensions, so that layerOrder changes for the same layers), markers (a custom layer's box set to
//     a new marker list, then a dispatched selection or view.requestMeasure), forRange (RectangleMarker.forRange of a
//     drawn range or cursor with a drawn assoc, class s), toggle (the toggle's effect, on or off), destroy.
// Each action's record: its kind (a label), and after the clock advance: the cursor and selection layers (view.layer,
// view.layerKids), each custom layer's (the same), the recorder's calls since the last read (markers, update, mount,
// destroy, draw and the client markers' update), the scrollPastEnd plugin's value, the content's style attribute, the
// viewport and the exceptions logged since the start; forRange records its markers.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: empty lines, an empty document, an empty marker list, an empty compartment, empty inserted text;
//   single element / many: one to three ranges, zero to three markers, one or two custom layers, two drawSelection
//     configs, two to six actions;
//   equal and duplicate elements: ranges drawn at the same position (merged by cm6), the same marker list set again,
//     client markers of equal ids and different classes, the same layer extensions reordered;
//   adjacent, overlapping, nested: widgets, replaced ranges, block widgets and selections drawn within three
//     boundaries of one position, so they touch, overlap or nest;
//   unsorted input: ranges with anchor after head, a main index other than the first, layers reordered;
//   boundaries: the document's start and end, line starts and ends, the viewport's edges in a tall document, a scroll
//     past the end;
//   consumer and extreme values: cursorBlinkRate 0, drawRangeCursor false, iosSelectionHandles false, the line padding
//     10.7 px and text indent -5.5 px of gen-s4.ts's F.range.linePadding, scales 1.5 and 2 of gen.ts;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the variants and separators above;
//   100 times the typical size: not applicable (the generator crosses features on short documents where they meet; the
//     tall document is 60 lines).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng} from "@harness/lib"

const FIXTURES = process.env.COMBO_OUT || "docs/parity/ferrum-view/fixtures/layer.jsonl"
const SEED = 20261236
const FIRST_ID = 320
const COUNT = 200
const CLASS_CHANCE = 0.5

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
const theme = (spec: any) => op("ext.theme", {spec})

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

/** The code point boundaries of a document as cm6 holds it (breaks normalized to one "\n", one position each). */
function boundsOf(cur: string) {
  const b: number[] = []
  let at = 0
  for (const ch of cur) { b.push(at); at += ch.length }
  b.push(at)
  return b
}

/** One program drawn from rng(SEED + index). */
function program(index: number) {
  const R = rng(SEED + index)
  const pd = R.next()
  const platform = pd < 0.65 ? "linux" : pd < 0.9 ? "ios" : "gecko"
  const variant = R.pick(VARIANTS)
  let sd = R.next(), sep: Sep = SEPS[SEPS.length - 1][1]
  for (const [w, s] of SEPS) { if (sd < w) { sep = s; break } sd -= w }
  const alphabet = CLASSES[variant].filter(c => !(sep.kind == "u2028sep" && c == "\u2028"))
  const word = (max: number) => { let s = ""; const n = R.int(max + 1); for (let j = 0; j < n; j++) s += R.pick(alphabet); return s }
  const lines: string[] = []
  const nLines = 1 + R.int(4)
  for (let i = 0; i < nLines; i++) lines.push(R.chance(0.25) ? "" : word(8))
  const tall = R.chance(0.15)
  if (tall) for (let i = 0; i < 60; i++) lines.push("ln ab")
  const doc = lines.join(sep.written)
  // the document as the generator expects cm6 to hold it, and the focal position in it
  let cur = lines.join("\n")
  let focal: number
  { const b = boundsOf(lines.slice(0, nLines).join("\n")); focal = b[R.int(b.length)] }
  const near = () => {
    const b = boundsOf(cur)
    let k = 0
    while (k + 1 < b.length && b[k + 1] <= focal) k++
    return b[Math.min(b.length - 1, Math.max(0, k - 3 + R.int(7)))]
  }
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

  const feats: string[] = []
  const pre: any[] = [st("log", lst([])), st("rec", op("recorder.make"))]
  const ext: any[] = []
  if (sep.facet) ext.push(op("ext.lineSeparator", {sep: sep.facet}))
  const multi = R.chance(0.6)
  if (multi) { ext.push(op("ext.multipleSelections")); feats.push("multipleSelections") }
  if (R.chance(0.85)) { ext.push(op("ext.exceptionSink", {log: $("log")})); feats.push("exceptionSink") }
  if (R.chance(0.15)) { ext.push(op("ext.contentAttributes", {attrs: {dir: "rtl"}})); feats.push("rtl") }
  if (R.chance(0.15)) { ext.push(op("ext.tabSize", {size: R.pick([2, 8])})); feats.push("tabSize") }
  if (R.chance(0.15)) { ext.push(theme({".cm-line": {paddingLeft: "10.7px", paddingRight: "7px", textIndent: R.pick(["-5.5px", "7px"])}})); feats.push("linePadding") }
  if (R.chance(0.1)) { ext.push(theme({".cm-content": {paddingTop: "50px"}})); feats.push("contentPadding") }
  if (R.chance(0.15)) { ext.push(theme({[`.cm-line:nth-child(${focalLine + 1})`]: {fontSize: "20px"}})); feats.push("bigLine") }
  const toggle = R.chance(0.1) && cur.length > 0
  if (toggle) {
    const [f, t] = sorted(pair())
    pre.push(st("tg", op("toggle.make", {from: f, to: t, cls: "big"})))
    ext.push(op("toggle.ext", {of: $("tg")}), theme({".big": {fontSize: "20px"}}))
    feats.push("toggle")
  }
  const ds: any[] = []
  let decoDrawn = false
  if (R.chance(0.45)) {
    decoDrawn = true
    const nPoint = R.int(3)
    for (let i = 0; i < nPoint; i++) {
      const w: any = {breaks: R.int(2)}
      if (R.chance(0.3)) w.br = true
      if (R.chance(0.15)) w.hidden = true
      ds.push(op("deco.range", {deco: op("decoration.widget", {spec: rec({widget: op("widget.inline", w), side: R.pick([1, -1])})}), from: near()}))
    }
    if (R.chance(0.5) && cur.length > 0) {
      const [f, t] = sorted(pair())
      const spec = R.chance(0.5) ? rec({widget: op("widget.inline", {breaks: 0})}) : {}
      ds.push(op("deco.range", {deco: op("decoration.replace", {spec}), from: f, to: t}))
    }
    if (R.chance(0.4)) {
      const start = R.chance(0.5)
      ds.push(op("deco.range", {deco: op("decoration.widget", {spec: rec({widget: op("widget.block", {height: R.pick([10, 30])}), block: true, side: start ? -1 : 1})}),
        from: start ? lineStart : lineEnd}))
    }
    if (R.chance(0.15)) {
      ds.push(op("deco.range", {deco: op("decoration.replace", {spec: rec({widget: op("widget.block", {height: 30}), block: true})}), from: lineStart, to: lineEnd}))
    }
    feats.push("decorations" + ds.length)
  }
  // the class decoration: a mark or line of class fz, which the theme gives a larger font, held by the field
  let cls: {from: number, to: number, lost: boolean} | null = null
  if (R.chance(CLASS_CHANCE)) {
    const d = R.next()
    const next = lineEnd < cur.length
    if (d < 0.3 && cur.length > 0) {
      const [f, t] = sorted(pair())
      ds.push(op("deco.range", {deco: op("decoration.mark", {spec: {class: "fz"}}), from: f, to: t}))
      cls = {from: f, to: t, lost: false}
      feats.push("classMark")
    } else {
      const at = d >= 0.5 && next ? lineEnd + 1 : lineStart
      ds.push(op("deco.range", {deco: op("decoration.line", {spec: {class: "fz"}}), from: at}))
      cls = {from: at, to: at, lost: false}
      feats.push(at == lineStart ? "classLine" : "classNextLine")
    }
    ext.push(theme({".fz": {fontSize: "24px"}}))
  }
  if (decoDrawn || cls) ext.push(op("ext.decorationsField", {of: ds}))

  // compartments and their contents
  const comps = ["ds", "layers", "spe", "size", "wrap"]
  for (const c of comps) pre.push(st("c_" + c, op("compartment.make")))
  pre.push(st("spe", op("ext.scrollPastEnd")))
  const dsConfig = () => {
    const c: any = {}
    const r = R.pick([undefined, 0, 500, 1200]); if (r !== undefined) c.cursorBlinkRate = r
    const d = R.pick([undefined, false, true]); if (d !== undefined) c.drawRangeCursor = d
    if (R.chance(0.3)) c.iosSelectionHandles = false
    return c
  }
  const dsContent = () => R.chance(0.8)
    ? lst([op("ext.drawSelection", {config: dsConfig()}), ...(R.chance(0.2) ? [op("ext.drawSelection", {config: dsConfig()})] : [])])
    : []
  const nLayers = R.chance(0.35) ? 1 + R.int(2) : 0
  const markerList = () => {
    if (R.chance(0.1)) return {throw: "markers failed"}
    const n = R.int(4), ms: any[] = []
    for (let i = 0; i < n; i++) {
      if (R.chance(0.3)) ms.push(op("marker.rect", {cls: "r", left: R.pick([0, 10]), top: R.pick([0, 22]), width: R.pick([null, 30]), height: 22}))
      else {
        const cls = R.pick(["KA", "KB", "KC", "KN"])
        ms.push(op("marker.client", {cls, id: R.pick(["a", "b", "c"]), ...(cls == "KA" ? {upd: R.chance(0.5)} : {}), rec: $("rec")}))
      }
    }
    return lst(ms)
  }
  for (let i = 0; i < nLayers; i++) {
    pre.push(st("box" + i, op("box.make", {value: markerList()})))
    const cfg: any = {above: R.chance(0.5), cls: "L" + i, source: $("box" + i), rec: $("rec")}
    if (R.chance(0.3)) cfg.ret = true
    if (R.chance(0.25)) cfg.updateOnDocViewUpdate = false
    if (R.chance(0.3)) cfg.mount = R.pick(["record", "zIndex"])
    if (R.chance(0.5)) cfg.destroy = true
    pre.push(st("L" + i, op("ext.layer", {config: op("layer.config", cfg)})))
    feats.push("layer" + i)
  }
  const layersContent = (initial: boolean) => {
    if (!nLayers) return []
    if (!initial && R.chance(0.25)) return []
    const ls = Array.from({length: nLayers}, (_, i) => $("L" + i))
    if (!initial && nLayers == 2 && R.chance(0.5)) ls.reverse()
    if (!initial && nLayers == 2 && R.chance(0.2)) ls.pop()
    return lst(ls)
  }
  const speContent = () => R.chance(0.35) ? $("spe") : []
  const sizeContent = () => {
    const s: any = {}
    if (R.chance(0.6)) s.height = R.pick([60, 120, 200]) + "px"
    if (R.chance(0.5)) s.width = R.pick([64, 96]) + "px"
    if (R.chance(0.25)) { s.transform = R.pick(["scale(1.5)", "scale(2)"]); s.transformOrigin = "0 0" }
    return Object.keys(s).length ? theme({"&": s}) : []
  }
  const wrapContent = () => R.chance(0.3) ? op("ext.lineWrapping") : []
  const content: Record<string, (initial: boolean) => any> = {ds: dsContent, layers: layersContent, spe: speContent,
    size: () => R.chance(0.55) ? sizeContent() : [], wrap: wrapContent}
  for (const c of comps) {
    const v = content[c](true)
    ext.push(op("compartment.of", {comp: $("c_" + c), ext: v}))
    if (!(Array.isArray(v) && v.length == 0)) feats.push(c)
  }
  const detached = R.chance(0.04)
  if (detached) feats.push("detached")

  const farOk = tall
  const ranges = (cursorChance: number) => {
    const n = 1 + R.int(3), rs: any[] = []
    for (let i = 0; i < n; i++) {
      const assoc = R.chance(0.3) ? {assoc: R.pick([-1, 1])} : {}
      if (R.chance(cursorChance)) rs.push(op("selection.cursor", {pos: near(), ...assoc}))
      else {
        let [a, h] = pair()
        if (farOk && R.chance(0.15)) h = cur.length
        if (R.chance(0.5)) [a, h] = [h, a]
        rs.push(op("selection.range", {anchor: a, head: h, ...assoc}))
      }
    }
    return op("selection.create", {ranges: rs, main: R.int(n)})
  }

  const reads = () => {
    const r: any = {
      cursorLayer: cap(op("view.layer", {view: V, cls: "cm-cursorLayer"})),
      cursor: cap(op("view.layerKids", {view: V, cls: "cm-cursorLayer"})),
      selectionLayer: cap(op("view.layer", {view: V, cls: "cm-selectionLayer"})),
      selection: cap(op("view.layerKids", {view: V, cls: "cm-selectionLayer"})),
    }
    for (let i = 0; i < nLayers; i++) {
      r["layer" + i] = cap(op("view.layer", {view: V, cls: "L" + i}))
      r["kids" + i] = cap(op("view.layerKids", {view: V, cls: "L" + i}))
    }
    r.calls = op("recorder.take", {of: $("rec")})
    r.spe = cap(op("scrollPastEnd.value", {view: V, ext: $("spe")}))
    r.style = cap(op("view.contentAttr", {view: V, name: "style"}))
    r.viewport = cap(op("view.viewport", {view: V}))
    r.errors = op("copy", {of: $("log")})
    return r
  }

  const steps: any[] = [
    ...pre,
    st("mount", op("try", {mode: "okOrError", steps: [
      st("s0", op("state.create", {doc, selection: ranges(0.5), extensions: ext})),
      st("v", op("view.mount", {state: $("s0"), ...(detached ? {detached: true} : {})})),
      adv(100),
    ]})),
    st("init", op("try", {mode: "okValueOrError", result: "initR", steps: [st("initR", rec(reads()))]})),
  ]
  const outActions: any[] = []
  const acts: any[] = []
  const nActs = 2 + R.int(5)
  const changeOk = !toggle
  // what a change did to the class decoration's line: moved (a change wholly before the line's start that changes the
  // length before it), vertical (that change inserts or deletes a line break); a change touching the range loses it
  let moved = false, vertical = false
  const lineStartOf = (pos: number) => pos == 0 ? 0 : cur.lastIndexOf("\n", pos - 1) + 1
  const applyChange = (from: number, to: number, ins: string) => {
    const norm = ins.split(sep.written).join("\n")
    if (cls && !cls.lost) {
      const ls = lineStartOf(cls.from), delta = norm.length - (to - from)
      if (to < cls.from) {
        if (to < ls && delta != 0) { moved = true; if (norm.includes("\n") || cur.slice(from, to).includes("\n")) vertical = true }
        cls.from += delta; cls.to += delta
      } else if (from <= cls.to) cls.lost = true
    }
    cur = cur.slice(0, from) + norm + cur.slice(to)
    if (focal > to) focal += norm.length - (to - from)
    else if (focal > from) focal = from
  }
  // with chance 0.5 while the class decoration is followed: a range of two of the last four boundaries before the start
  // of its line (equal with chance 0.3: an insertion), so that the change moves the line; null otherwise
  const beforeClass = (): [number, number] | null => {
    if (!cls || cls.lost || !R.chance(0.5)) return null
    const ls = lineStartOf(cls.from)
    const bs = boundsOf(cur).filter(x => x < ls).slice(-4)
    if (!bs.length) return null
    const a = R.pick(bs), b = R.chance(0.3) ? a : R.pick(bs)
    return a <= b ? [a, b] : [b, a]
  }
  const insertText = () => { let s = word(3); if (R.chance(0.3)) s += sep.written + word(2); return s }
  for (let i = 0; i < nActs; i++) {
    const last = i == nActs - 1
    const kinds = ["select", "select", "effect", "scroll", "measure", "advance", "reconfigure", "reconfigure", "forRange",
      ...(changeOk ? ["change", "change", "two"] : []), ...(changeOk && cls ? ["change", "change", "two"] : []), ...(nLayers ? ["markers", "markers"] : []), ...(toggle ? ["toggle", "toggle"] : []),
      ...(last ? ["destroy"] : [])]
    const kind = R.pick(kinds)
    const r = (x: string) => x + i
    const inner: any[] = []
    const fields: any = {kind: label(kind)}
    let ms = R.pick([0, 16, 100, 100])
    moved = vertical = false
    const lostBefore = !cls || cls.lost
    if (kind == "select") {
      inner.push(op("view.dispatch", {view: V, spec: rec({selection: ranges(0.5)})}))
    } else if (kind == "change") {
      const [f, t] = beforeClass() ?? (R.chance(0.3) ? (() => { const x = near(); return [x, x] as [number, number] })() : sorted(pair()))
      const ins = insertText()
      const spec: any = {changes: {from: f, to: t, insert: ins}}
      applyChange(f, t, ins)
      if (R.chance(0.3)) { const x = near(); spec.selection = {anchor: x, head: near()} }
      inner.push(op("view.dispatch", {view: V, spec}))
    } else if (kind == "two") {
      const specs: any[] = []
      for (let k = 0; k < 2; k++) {
        const [f, t] = beforeClass() ?? sorted(pair()), ins = insertText()
        specs.push({changes: {from: f, to: t, insert: ins}})
        applyChange(f, t, ins)
      }
      inner.push(op("view.dispatchAll", {view: V, specs}))
    } else if (kind == "effect") {
      const y = R.pick([undefined, "start", "end", "center", "nearest"])
      const pos = tall && R.chance(0.3) ? cur.length : near()
      inner.push(op("view.dispatch", {view: V, spec: rec({effects: op("effect.scrollIntoView", {pos, ...(y ? {y} : {})})})}))
    } else if (kind == "scroll") {
      inner.push(op("view.scroll", {view: V, top: R.pick([0, 30, 2000])}), op("view.requestMeasure", {view: V}))
      if (ms == 0) ms = 16
    } else if (kind == "measure") {
      inner.push(op("view.requestMeasure", {view: V}))
    } else if (kind == "advance") {
      ms = R.pick([16, 500, 1300])
    } else if (kind == "reconfigure") {
      const c = R.pick(nLayers ? comps : comps.filter(x => x != "layers"))
      const v = c != "layers" && R.chance(0.25) ? [] : content[c](false)
      fields.compartment = label(c)
      inner.push(op("view.dispatch", {view: V, spec: rec({effects: op("effect.reconfigure", {comp: $("c_" + c), ext: v})})}))
    } else if (kind == "markers") {
      const k = R.int(nLayers)
      inner.push(op("box.set", {of: $("box" + k), value: markerList()}))
      inner.push(R.chance(0.5) ? op("view.dispatch", {view: V, spec: rec({selection: ranges(0.5)})}) : op("view.requestMeasure", {view: V}))
      fields.layer = label("L" + k)
    } else if (kind == "forRange") {
      const sel = ranges(0.5)
      fields.markers = op("map", {over: op("item", {of: op("let", {value: sel}), index: "ranges"}), as: "rg",
        do: op("marker.forRange", {view: V, cls: "s", range: $("rg")})})
    } else if (kind == "toggle") {
      inner.push(op("view.dispatch", {view: V, spec: rec({effects: op("toggle.effect", {of: $("tg"), on: R.chance(0.7)})})}))
    } else {
      inner.push(op("view.destroy", {view: V}))
    }
    inner.push(adv(ms))
    acts.push({kind, ms, moved: moved && !lostBefore && !cls!.lost, vertical: vertical && !lostBefore && !cls!.lost})
    inner.push(st(r("r"), rec({...fields, ...reads()})))
    steps.push(st(r("a"), op("try", {steps: inner, mode: "okValueOrError", result: r("r")})))
    outActions.push($(r("a")))
  }
  const input: any = {steps, out: {mount: $("mount"), init: $("init"), actions: outActions},
    case: "combo", variant, seed: SEED + index, note: [sep.kind, ...(tall ? ["tall"] : []), ...feats].join(" ")}
  if (platform != "linux") input.platform = platform
  return {input, platform, acts}
}

async function main() {
  const t0 = Date.now()
  const b = await openBrowser({crate: "ferrum-view", chunk: "layer"})
  const engines: Record<string, any> = {}
  for (const pl of ["linux", "ios", "gecko"]) engines[pl] = await b.stamp(pl as any)
  const write = fixtureWriter(FIXTURES, !!process.env.COMBO_OUT)
  const outs: Promise<[string, any]>[] = []
  const metas: any[][] = []
  for (let i = 0; i < COUNT; i++) {
    const {input, platform, acts} = program(i)
    metas.push(acts)
    input.engine = engines[platform]
    const id = "F" + String(FIRST_ID + i).padStart(4, "0")
    const out = b.run(input, 60000)
    write(null as any, [], input, out, id)
    outs.push(out.then(o => [id, o] as [string, any], e => [id, {runError: String(e)}] as [string, any]))
  }
  const all = await Promise.all(outs)
  await b.close()
  let actionErrors = 0, actions = 0
  const mountErrors: string[] = [], stopped: string[] = [], p1: string[] = [], p1v: string[] = []
  for (const [n, [id, o]] of all.entries()) {
    if (!o?.ok) { stopped.push(id); continue }
    if (o.ok.mount !== "ok") mountErrors.push(id)
    for (const a of o.ok.actions) { actions++; if (a && a.error) actionErrors++ }
    if (o.ok.mount !== "ok") continue
    // P1: the first action of the program that holds the pair, its changes all applied so far (an earlier change that
    // threw would leave the generator's copy of the document behind cm6's)
    let hit = false, vert = false
    for (const [j, m] of metas[n].entries()) {
      const a = o.ok.actions[j]
      if (!a || a.error) { if (m.kind == "change" || m.kind == "two") break; continue }
      if (m.moved && m.ms > 0) {
        const lay = a.ok.selectionLayer?.ok, kids = a.ok.selection?.ok
        if (lay?.present && Array.isArray(kids) && kids.length > 0) { hit = true; if (m.vertical) vert = true }
      }
    }
    if (hit) p1.push(id)
    if (vert) p1v.push(id)
  }
  console.log(`gen-combo: P1 ${p1.length}: ${p1.join(" ")}`)
  console.log(`gen-combo: P1 with a line break inserted or deleted before the line ${p1v.length}: ${p1v.join(" ")}`)
  console.log(`gen-combo: ${actions} actions, ${actionErrors} recorded as an error`)
  console.log(`gen-combo: mount threw ${mountErrors.length}: ${mountErrors.join(" ")}`)
  console.log(`gen-combo: stopped ${stopped.length}: ${stopped.join(" ")}`)
  console.log(`gen-combo: ${((Date.now() - t0) / 1000).toFixed(1)} s`)
  if (all.length != COUNT) throw new Error(`gen-combo: ${all.length} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
