// Generator of chunk `gutter` (ferrum-view), the combinations run (docs/parity/ferrum-view/cards/spec-auditor.md
// "gutter combination generator"; docs/parity/ferrum-view/plan.md "S4, combinations rollout"; M131 of
// docs/decisions/method.md): programs that each draw several of the features the units of mirrors/cm6/view/src/gutter.ts,
// panel.ts and dialog.ts read (the gutter plugin's syncGutters, updateGutters, UpdateContext, SingleGutterView,
// GutterElement and advanceCursor; lineNumbers, lineNumberMarkers, lineNumberWidgetMarker, gutterLineClass,
// gutterWidgetClass, highlightActiveLineGutter and unfixGutters; the panel plugin, PanelGroup and panels' containers;
// showDialog, createDialog, the dialog field and getDialog) at once, on a short document where the drawn features meet
// at one line (the focal line), then a sequence of that scope's actions and reads of their results. Each fixture has
// item_id null and behaviors []: no behavior row reads it. It appends to docs/parity/ferrum-view/fixtures/gutter.jsonl
// after gen-fix-s2.ts's F0272 (fixtureWriter(path, false), ids from F0273); oracle/cm6/order.json runs it last in
// `gutter`'s list. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/gutter/gen-combo.ts
// With COMBO_OUT=<file> it writes a new file there instead (the same ids), for a run with ORACLE_SEED_SALT set that
// must leave fixtures/gutter.jsonl alone. At its end it prints the ids of the programs that have the known pair, read
// from each program's input and output:
//   P1 a block widget of side -1 (ext.blocksField widgets, side -1) at a line start p and a gutter marker at p (in a
//      gutter's marker set, the lineNumberMarkers set or the gutterLineClass set the program installs), where the
//      first read (init) shows a composite line block holding a widget part [p, p] of type WidgetBefore (1) and a
//      text part from p (view.advanceCursor.B1 of docs/parity/ferrum-view/raw/behaviors.jsonl);
// and the count of actions recorded as an error and of programs an error or a timeout ended.
//
// Each fixture is a program of interp.ts (its header documents every op), run in the linux page of tools/cm6/browser.ts
// (no unit of the scope reads a platform flag: gutter.ts, panel.ts and dialog.ts import nothing of browser.ts), each
// program in a fresh document and realm. Each action runs inside a `try` (mode okValueOrError) and its read inside a
// second `try`, so that a step that throws records its error and the program goes on; the between ops an action needs
// (a mouse press on a gutter, a key in a dialog, the idle point after a scroll or a resize) run between the two, as
// tools/cm6/program.ts allows them only as a program's own steps. Decorations come from ext.blocksField, a StateField
// mapped through each transaction's changes (Q188), and the markers of the first gutter, when drawn from a field, from
// markerField (mapped the same way); the other marker sets (a second gutter's, lineNumberMarkers, gutterLineClass) are
// static, as a caller that provides a fixed set gives them, so after a change their positions are the first document's.
//
// Seed: 20261273 (rng of @harness/lib, reseeded by ORACLE_SEED_SALT): each program draws from rng(SEED + its index).
// Count: COUNT (200) programs, F0273 to F0472, checked at the end.
// Draws per program (each independent unless said):
//   the document: 1 to 5 lines of 0 to 5 characters of one text class (variant): "ascii" (letters and a space),
//     "bmp" (é, 中, ß), "astral" (U+1D400, U+1F600 among letters), "rtl" (Hebrew letters and a space), "combining"
//     (e and U+0301), "tabs" (a tab among letters), "mixed" (the characters of all of them); a line is empty with chance
//     0.25; a tall document (0.12): 80 to 160 lines, with the theme "&" height 200px so that the editor scrolls and the
//     viewport ends inside the document; a long line (0.2): one line of 60 to 100 characters, which wraps under
//     lineWrapping;
//   the separator: "\n" (0.4); "\r\n" with EditorState.lineSeparator "\r\n" (0.25); "\r\n" written into the document
//     with no lineSeparator (0.15: cm6 splits it, the document's breaks are "\n"); a lone "\r" (0.1); "\n" with a
//     U+2028 written inside the focal line (0.1);
//   the focal line: any line (in a tall document one of its first 60); the focal position: the focal line's start
//     (0.6) or another character boundary of it; every drawn position is a character boundary within three boundaries
//     of the focal position, or a line start or end of the focal line or a line next to it;
//   extensions, each with its chance: a first gutter "ga" (0.75) whose markers are a markerField (0.6), a static set
//     (0.25) or two static sets (0.15), 1 to 4 markers each (marker.dom with class "" or "mk", marker.class "mc",
//     marker.identity; a range marker with chance 0.1; at the focal line's start with chance 0.5), with
//     renderEmptyElements (0.25), side "after" (0.2), lineMarker (0.3: "new", "same" or "none", nullAt a line start
//     with chance 0.3; the throwing callback fn.throwing with chance 0.1 of those), widgetMarker (0.3, nullFor a name
//     with chance 0.3), lineMarkerChange (0.2: "selectionSet", true or false), initialSpacer and updateSpacer (0.2,
//     equal with chance 0.3), a mousedown handler (0.3, returning true or false); a second gutter "gb" (0.3) with a
//     static set, side "after" (0.3), renderEmptyElements (0.3), under Prec.high (0.3); lineNumbers inside a
//     compartment (0.5; its config 0.4: formatNumber "lines" or "prefix", a mousedown handler with chance 0.5);
//     lineNumberMarkers (0.15) and lineNumberWidgetMarker (0.15); gutterLineClass (0.2), a static set of marker.class
//     "lc"; gutterWidgetClass (0.15); highlightActiveLineGutter (0.35); gutters({fixed: false}) (0.15); decorations
//     (0.55): 1 to 3 of a block widget of side -1 at the focal line's start (weight 3), a block widget of side 1 at its
//     end (2), a block widget at the next line's start (1), a block replacement with a widget over the focal line (1),
//     a block replacement without a widget over it (1), an inline replacement over two drawn positions (1); a line
//     decoration "big" at the focal line's start with the theme ".big" fontSize 24px (0.2); lineWrapping (0.25); the
//     direction: editorAttributes dir "rtl" (0.08) or contentAttributes dir "rtl" (0.08); drawSelection (0.1);
//     allowMultipleSelections (0.5); panels (0.3): 1 to 3 panel constructors (top with chance 0.4 each) in a panelList
//     field, set at the start with chance 0.5, and panels() with a top and a bottom container (0.25 of those);
//   the selection: 1 to 3 ranges (cursors with chance 0.5 each), its main index drawn (selection.make); focus (0.5);
//   the actions: 2 to 6, each one of change (an insertion of a drawn text at a drawn position, a deletion of two drawn
//     positions or a replacement), select (a dispatched selection of 1 to 3 ranges), markers (the markerField's effect
//     with a new set), reconfigure (the lineNumbers compartment to [], lineNumbers(), lineNumbers with a "prefix"
//     formatNumber, or gutters({fixed: false})), append (StateEffect.appendConfig of a gutter "gc" with a static set),
//     measure (view.requestMeasure), resize (the editor element's height set to 120px, 300px or ""), scroll
//     (scrollDOM.scrollTop to 0, 100, 500, 1500 or 3000), click (a mouse press and release at x 3, 12 or 590 and the
//     middle of one of the first 12 lines by the default line height), dialog (showDialog with a drawn label, input,
//     top, class, focus and submitLabel; then Enter or Escape with chance 0.5), closeDialog (the last dialog's close
//     effect), panels (the panelList's effect with a drawn subset of the constructors), focus (view.focus).
//   Conditions: markers is drawn only in a program whose first gutter takes a markerField, panels only in one with a
//     panelList, closeDialog only after a dialog action (each effect needs its field or its dialog); every other draw is
//     independent.
// Each action's record: its kind (a label), the action's own try ({ok: "returned undefined"} or its error), and a read:
// gutters.snap, view.lineBlocks, view.lineClasses, the callbacks' log, the markerField's value when there is one,
// panels.layout, the dialog's state for a dialog action, the document, and the exception sink's entries; the program
// ends with margins, gutters.rects, editor.kids and scroll.kids and the page's uncaught errors.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: empty lines, an empty document (every line empty), an empty insertion, gutters with no markers, a
//     lineMarker returning null, a showPanel list emptied, a reconfiguration to [];
//   single element / many: one to four markers per set, two sets, one to three gutters, one to three panels, several
//     dialogs, one to three ranges, two to six actions;
//   equal and duplicate elements: markers drawn at one position (several per line), the same marker returned by a
//     "same" lineMarker on every line, an updateSpacer giving an equal marker, the same selection dispatched twice;
//   adjacent, overlapping, nested: block widgets before and after one line, a block replacement over a line with a
//     widget at its start, markers and line classes at one line start, panels top and bottom, a dialog over panels;
//   unsorted input: markers given out of order (cm6 sorts them), ranges with anchor after head, a main index other
//     than the first;
//   boundaries: the document's start and end, line starts and ends, the viewport's edge in a tall document scrolled;
//   consumer and extreme values: lineNumbers() (basic-setup), highlightActiveLineGutter, class-only markers, Prec.high
//     gutters, goto-line's dialog shape (a label and a text input, focus true), fixed: false;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the variants and separators above;
//   100 times the typical size: a tall document of up to 160 lines (the scope's units read only the viewport).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng} from "@harness/lib"

const FIXTURES = process.env.COMBO_OUT || "docs/parity/ferrum-view/fixtures/gutter.jsonl"
const SEED = 20261273
const FIRST_ID = 273
const COUNT = 200
const LINE_HEIGHT = 22.390625  // docs/parity/ferrum-view/oracle/cm6/metrics.json defaultLineHeight: aims the clicks

// --- program builders (as in gen.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const adv = (ms: number) => op("clock.advance", {ms})
const idle = () => op("input.mouse", {type: "mouseMoved", x: 790, y: 590})
const rec = (o: any) => op("record", {of: o})
const label = (text: string) => op("label", {text})
const take = (log: string) => op("log.take", {of: $(log)})
const dispatch = (spec: any) => op("view.dispatch", {view: V, spec: rec(spec)})
const press = (x: number, y: number, type: string) => op("input.mouse", {type, x, y, button: "left", clickCount: 1})
const key = (k: "Enter" | "Escape") => k == "Enter" ? op("input.key", {key: "Enter", code: "Enter", keyCode: 13, text: "\r"})
  : op("input.key", {key: "Escape", code: "Escape", keyCode: 27})
const tryOf = (steps: any[], result?: string) => op("try", {steps, mode: "okValueOrError", ...(result ? {result} : {})})

const CLASSES: Record<string, string[]> = {
  ascii: ["a", "b", "c", " "],
  bmp: ["é", "中", "ß", "a"],
  astral: ["\u{1D400}", "\u{1F600}", "a", "b"],
  rtl: ["\u05D0", "\u05D1", "\u05D2", " "],
  combining: ["e", "\u0301", "a", " "],
  tabs: ["\t", "a", "b", "c"],
}
CLASSES.mixed = [...new Set(Object.values(CLASSES).flat())]
const VARIANTS = Object.keys(CLASSES)
const TEXTS = ["x", "", "\n", "ab\ncd", "\u{1D400}", "é\n", "p\r\nq", "\n\n"]

/** One program drawn from rng(SEED + index); `meta` keeps what the property reads from the input. */
function program(index: number) {
  const R = rng(SEED + index)
  const variant = R.pick(VARIANTS), alphabet = CLASSES[variant]
  const tall = R.chance(0.12)
  const nLines = tall ? 80 + R.int(81) : 1 + R.int(5)
  const word = (n: number) => { let s = ""; for (let j = 0; j < n; j++) s += R.pick(alphabet); return s }
  const lines: string[] = []
  for (let i = 0; i < nLines; i++) lines.push(R.chance(0.25) ? "" : word(1 + R.int(5)))
  const long = R.chance(0.2)
  if (long) lines[R.int(Math.min(nLines, 5))] = word(60 + R.int(41))
  const sepDraw = R.next()
  const sepKind = sepDraw < 0.4 ? "lf" : sepDraw < 0.65 ? "crlf-facet" : sepDraw < 0.8 ? "crlf-text" : sepDraw < 0.9 ? "cr" : "ls"
  const fl = R.int(tall ? Math.min(nLines, 60) : nLines)
  if (sepKind == "ls") { const l = lines[fl]; const k = R.int([...l].length + 1); const cs = [...l]; cs.splice(k, 0, "\u2028"); lines[fl] = cs.join("") }
  const written = sepKind == "lf" || sepKind == "ls" ? "\n" : sepKind == "cr" ? "\r" : "\r\n"
  const doc = lines.join(written)
  // the character boundaries of cm6's document (UTF-16 offsets), each one's line, and each line's start
  const bounds: number[] = [], lineOf: number[] = [], starts: number[] = []
  let at = 0
  lines.forEach((l, i) => {
    starts.push(at)
    let o = 0
    for (const ch of l) { bounds.push(at + o); lineOf.push(i); o += ch.length }
    bounds.push(at + l.length); lineOf.push(i)
    at += l.length + 1  // a line break counts one position whatever the separator (Text, mirrors/cm6/state)
  })
  const docLen = at - 1
  const lineEnd = (i: number) => starts[i] + lines[i].length
  const focalLineBounds = bounds.map((b, k) => [b, k] as const).filter(([, k]) => lineOf[k] == fl)
  const fk = R.chance(0.6) ? focalLineBounds[0][1] : R.pick(focalLineBounds)[1]
  const focal = bounds[fk], focalStart = starts[fl]
  const around = () => {
    const t = R.next()
    if (t < 0.6) { const k = Math.min(bounds.length - 1, Math.max(0, fk - 3 + R.int(7))); return bounds[k] }
    const li = Math.min(nLines - 1, Math.max(0, fl - 1 + R.int(3)))
    return t < 0.8 ? starts[li] : lineEnd(li)
  }
  const pair = (): [number, number] => {
    let a = around(), b = around()
    if (a == b) { const k = bounds.indexOf(a); b = bounds[k + 1 < bounds.length ? k + 1 : Math.max(0, k - 1)] }
    return [a, b]
  }
  const sorted = (x: [number, number]): [number, number] => x[0] <= x[1] ? x : [x[1], x[0]]
  const nonEmpty = docLen > 0

  const feats: string[] = [variant, sepKind]
  if (tall) feats.push("tall")
  if (long) feats.push("longLine")
  const pre: any[] = [st("log", op("list", {of: []})), st("sink", op("list", {of: []})), st("errs", op("list", {of: []})),
    op("page.errors", {log: $("errs")})]
  const ext: any[] = [op("ext.exceptionSink", {log: $("sink")})]
  const theme: any = {}
  const markersAt: number[] = []  // every gutter marker position the program installs (for P1)
  if (tall) theme["&"] = {height: "200px"}
  if (sepKind == "crlf-facet") ext.push(op("ext.lineSeparator", {sep: "\r\n"}))
  let mk = 0
  const marker = () => {
    const t = R.next(), n = "m" + (mk++)
    return t < 0.45 ? op("marker.dom", {id: n, ...(R.chance(0.5) ? {cls: "mk"} : {}), log: $("log")})
      : t < 0.75 ? op("marker.class", {cls: "mc", log: $("log")}) : op("marker.identity", {id: n, log: $("log")})
  }
  const markerSet = (track: boolean) => {
    const n = 1 + R.int(4), rs: any[] = []
    for (let i = 0; i < n; i++) {
      const m = marker()
      if (R.chance(0.1) && nonEmpty) { const [f, t] = sorted(pair()); rs.push([f, t, m]); if (track) markersAt.push(f) }
      else { const p = R.chance(0.5) ? focalStart : around(); rs.push([p, m]); if (track) markersAt.push(p) }
    }
    return op("markers.set", {of: rs})
  }
  const handler = (name: string) => rec({mousedown: op("fn.gutterHandler", {log: $("log"), name, returns: R.chance(0.5)})})
  let hasField = false
  if (R.chance(0.75)) {
    const t = R.next()
    let markers: any
    if (t < 0.6) {
      hasField = true
      pre.push(st("mf", op("markerField.make", {init: markerSet(true)})))
      ext.push(op("markerField.ext", {of: $("mf")}))
      markers = op("fn.markers", {field: $("mf")})
      feats.push("ga:field")
    } else if (t < 0.85) { markers = op("fn.markers", {set: markerSet(true)}); feats.push("ga:set") }
    else { markers = op("fn.markers", {sets: [markerSet(true), markerSet(true)]}); feats.push("ga:sets") }
    const config: any = {class: "ga", markers}
    if (R.chance(0.25)) { config.renderEmptyElements = true; feats.push("renderEmpty") }
    if (R.chance(0.2)) { config.side = "after"; feats.push("ga:after") }
    if (R.chance(0.3)) {
      if (R.chance(0.1)) { config.lineMarker = op("fn.throwing", {message: "lineMarker failed"}); feats.push("lineMarker:throws") }
      else {
        const result = R.pick(["new", "same", "none"])
        config.lineMarker = op("fn.lineMarker", {log: $("log"), result, ...(result == "same" ? {marker: op("marker.dom", {id: "same", log: $("log")})} : {}),
          ...(R.chance(0.3) ? {nullAt: [starts[Math.min(nLines - 1, Math.max(0, fl - 1 + R.int(3)))]]} : {}), markerLog: $("log")})
        feats.push("lineMarker:" + result)
      }
    }
    if (R.chance(0.3)) { config.widgetMarker = op("fn.widgetMarker", {log: $("log"), ...(R.chance(0.3) ? {nullFor: [R.pick(["WB", "WA", "WN", "WR"])]} : {}), markerLog: $("log")}); feats.push("widgetMarker") }
    if (R.chance(0.2)) { const answer = R.pick(["selectionSet", true, false]); config.lineMarkerChange = op("fn.lineMarkerChange", {log: $("log"), answer}); feats.push("lineMarkerChange") }
    if (R.chance(0.2)) {
      config.initialSpacer = op("fn.initialSpacer", {marker: op("marker.dom", {id: "sp", log: $("log")})})
      config.updateSpacer = op("fn.updateSpacer", {log: $("log"), prefix: "sp", markerLog: $("log"), ...(R.chance(0.3) ? {equal: true} : {})})
      feats.push("spacer")
    }
    if (R.chance(0.3)) { config.domEventHandlers = handler("ga.mousedown"); feats.push("ga:handler") }
    ext.push(op("ext.gutter", {config: rec(config)}))
  }
  if (R.chance(0.3)) {
    const config: any = {class: "gb", markers: op("fn.markers", {set: markerSet(true)})}
    if (R.chance(0.3)) config.side = "after"
    if (R.chance(0.3)) config.renderEmptyElements = true
    const g = op("ext.gutter", {config: rec(config)})
    const high = R.chance(0.3)
    ext.push(high ? op("ext.prec", {level: "high", ext: g}) : g)
    feats.push("gb" + (config.side ? ":after" : "") + (high ? ":high" : ""))
  }
  pre.push(st("lnc", op("compartment.make")))
  let lnExt: any = op("list", {of: []})
  if (R.chance(0.5)) {
    if (R.chance(0.4)) {
      const config: any = {}
      config.formatNumber = R.chance(0.5) ? op("fn.formatNumber", {style: "lines"}) : op("fn.formatNumber", {style: "prefix", prefix: "#"})
      if (R.chance(0.5)) config.domEventHandlers = handler("ln.mousedown")
      lnExt = op("ext.lineNumbers", {config: rec(config)})
      feats.push("lineNumbers:config")
    } else { lnExt = op("ext.lineNumbers"); feats.push("lineNumbers") }
  }
  ext.push(op("compartment.of", {comp: $("lnc"), ext: lnExt}))
  if (R.chance(0.15)) { ext.push(op("ext.lineNumberMarkers", {set: markerSet(true)})); feats.push("lineNumberMarkers") }
  if (R.chance(0.15)) { ext.push(op("ext.lineNumberWidgetMarker", {fn: op("fn.widgetDom", {id: "lnw", markerLog: $("log")})})); feats.push("lineNumberWidgetMarker") }
  if (R.chance(0.2)) {
    const n = 1 + R.int(3), rs: any[] = []
    for (let i = 0; i < n; i++) { const p = R.chance(0.5) ? focalStart : around(); rs.push([p, op("marker.class", {cls: "lc"})]); markersAt.push(p) }
    ext.push(op("ext.gutterLineClass", {set: op("markers.set", {of: rs})})); feats.push("gutterLineClass")
  }
  if (R.chance(0.15)) { ext.push(op("ext.gutterWidgetClass", {fn: op("fn.widgetClass", {cls: "wc"})})); feats.push("gutterWidgetClass") }
  if (R.chance(0.35)) { ext.push(op("ext.highlightActiveLineGutter")); feats.push("activeLineGutter") }
  if (R.chance(0.15)) { ext.push(op("ext.gutters", {config: {fixed: false}})); feats.push("unfixed") }
  // decorations, mapped through each change (Q188)
  const deco: any = {}
  const before: number[] = []  // positions of the side -1 block widgets (for P1)
  if (R.chance(0.55)) {
    const n = 1 + R.int(3)
    for (let i = 0; i < n; i++) {
      const t = R.int(9)
      if (t < 3) { (deco.widgets ??= []).push([focalStart, "WB", 20, -1]); before.push(focalStart) }
      else if (t < 5) (deco.widgets ??= []).push([lineEnd(fl), "WA", 14, 1])
      else if (t < 6) { const li = Math.min(nLines - 1, fl + 1); (deco.widgets ??= []).push([starts[li], "WN", 10, -1]); before.push(starts[li]) }
      else if (t < 7) (deco.replaces ??= []).push([focalStart, lineEnd(fl), "WR", 30])
      else if (t < 8) (deco.bare ??= []).push([focalStart, lineEnd(fl)])
      else if (nonEmpty) (deco.inline ??= []).push(sorted(pair()))
    }
  }
  if (R.chance(0.2)) { (deco.lines ??= []).push([focalStart, "big"]); theme[".big"] = {fontSize: "24px"}; feats.push("bigLine") }
  if (Object.keys(deco).length) { ext.push(op("ext.blocksField", deco)); feats.push("deco:" + Object.keys(deco).join("+")) }
  if (Object.keys(theme).length) ext.push(op("ext.theme", {spec: theme}))
  if (R.chance(0.25)) { ext.push(op("ext.lineWrapping")); feats.push("lineWrapping") }
  const dir = R.next()
  if (dir < 0.08) { ext.push(op("ext.editorAttributes", {attrs: {dir: "rtl"}})); feats.push("editor:rtl") }
  else if (dir < 0.16) { ext.push(op("ext.contentAttributes", {attrs: {dir: "rtl"}})); feats.push("content:rtl") }
  if (R.chance(0.1)) { ext.push(op("ext.drawSelection")); feats.push("drawSelection") }
  if (R.chance(0.5)) { ext.push(op("ext.multipleSelections")); feats.push("multipleSelections") }
  const ctors: string[] = []
  let panelsAtStart: string[] = []
  if (R.chance(0.3)) {
    const n = 1 + R.int(3)
    for (let i = 0; i < n; i++) {
      const name = "P" + i
      pre.push(st(name, op("panel.ctor", {name, log: $("log"), ...(R.chance(0.4) ? {top: true} : {})})))
      ctors.push(name)
    }
    pre.push(st("pl", op("panelList.make")))
    ext.push(op("panelList.ext", {of: $("pl")}))
    if (R.chance(0.25)) {
      pre.push(st("tc", op("page.container", {cls: "topC"})), st("bc", op("page.container", {cls: "botC"})))
      ext.push(op("ext.panels", {config: rec({topContainer: $("tc"), bottomContainer: $("bc")})}))
      feats.push("panelContainers")
    }
    if (R.chance(0.5)) panelsAtStart = ctors.filter(() => R.chance(0.6))
    feats.push("panels")
  }
  const selection = (cursorChance: number) => {
    const n = 1 + R.int(3), rs: any[] = []
    for (let i = 0; i < n; i++) { if (R.chance(cursorChance)) { const x = around(); rs.push([x, x]) } else rs.push(R.chance(0.5) ? pair() : sorted(pair()).reverse()) }
    return op("selection.make", {ranges: rs, main: R.int(n)})
  }
  const focused = R.chance(0.5)
  if (focused) feats.push("focused")

  const fieldRead = hasField ? {field: op("markerField.value", {view: V, of: $("mf")})} : {}
  const read = (more: any = {}) => rec({snap: op("gutters.snap", {view: V}), blocks: op("view.lineBlocks", {view: V}),
    lineClasses: op("view.lineClasses", {view: V}), log: take("log"), ...fieldRead, panels: op("panels.layout", {view: V}),
    doc: op("view.doc", {view: V}), sink: take("sink"), ...more})
  const steps: any[] = [...pre,
    st("v", op("view.mount", {doc, extensions: ext, selection: selection(0.5)})), adv(100),
    ...(panelsAtStart.length ? [dispatch({effects: op("panelList.effect", {of: $("pl"), ctors: panelsAtStart.map($)})}), adv(50)] : []),
    ...(focused ? [op("view.focus", {view: V}), adv(20)] : []),
    st("init", tryOf([st("i0", read())], "i0")),
  ]
  const outActions: any[] = []
  const nActs = 2 + R.int(5)
  let dialogs = 0
  for (let i = 0; i < nActs; i++) {
    const kinds = ["change", "change", "select", "reconfigure", "append", "measure", "resize", "scroll", "click", "click", "dialog", "focus",
      ...(hasField ? ["markers", "markers"] : []), ...(ctors.length ? ["panels", "panels"] : []), ...(dialogs ? ["closeDialog"] : [])]
    const kind = R.pick(kinds)
    const r = (x: string) => x + i
    const act: any[] = [], between: any[] = []
    let more: any = {}
    if (kind == "change") {
      const t = R.next()
      if (t < 0.5 || !nonEmpty) act.push(dispatch({changes: rec({from: around(), insert: R.pick(TEXTS)})}))
      else { const [f, to] = sorted(pair()); act.push(dispatch({changes: rec({from: f, to, ...(t < 0.75 ? {} : {insert: R.pick(TEXTS)})})})) }
      act.push(adv(50))
    } else if (kind == "select") {
      act.push(dispatch({selection: selection(0.6)}), adv(50))
    } else if (kind == "markers") {
      act.push(dispatch({effects: op("markerField.effect", {of: $("mf"), set: markerSet(false)})}), adv(50))
    } else if (kind == "reconfigure") {
      const t = R.int(4)
      const e = t == 0 ? op("list", {of: []}) : t == 1 ? op("ext.lineNumbers") : t == 2 ? op("ext.lineNumbers", {config: rec({formatNumber: op("fn.formatNumber", {style: "prefix", prefix: "#"})})})
        : op("ext.gutters", {config: {fixed: false}})
      act.push(dispatch({effects: op("effect.reconfigure", {comp: $("lnc"), ext: e})}), adv(50))
    } else if (kind == "append") {
      act.push(dispatch({effects: op("effect.appendConfig", {ext: op("ext.gutter", {config: rec({class: "gc", markers: op("fn.markers", {set: markerSet(false)})})})})}), adv(50))
    } else if (kind == "measure") {
      act.push(op("view.requestMeasure", {view: V}), adv(50))
    } else if (kind == "resize") {
      act.push(op("dom.style", {of: op("view.element", {view: V}), prop: "height", value: R.pick(["120px", "300px", ""])}))
      between.push(idle(), adv(100))
    } else if (kind == "scroll") {
      act.push(op("view.scrollTop", {view: V, top: R.pick([0, 100, 500, 1500, 3000])}))
      between.push(idle(), adv(100))
    } else if (kind == "click") {
      const x = R.pick([3, 12, 590]), y = Math.round((4 + (R.int(Math.min(nLines, 12)) + 0.5) * LINE_HEIGHT) * 100) / 100
      between.push(press(x, y, "mousePressed"), press(x, y, "mouseReleased"), adv(50))
    } else if (kind == "dialog") {
      const config: any = {}
      if (R.chance(0.7)) config.label = R.pick(["Go to line", "Name", "\u{1D400}é"])
      if (R.chance(0.6)) config.input = R.chance(0.5) ? {type: "text", name: "line", value: "1"} : {value: ""}
      if (R.chance(0.4)) config.top = true
      if (R.chance(0.4)) config.class = R.pick(["cm-goto-line", "dlg"])
      if (R.chance(0.6)) config.focus = true
      if (R.chance(0.3)) config.submitLabel = "go"
      act.push(st("d" + dialogs, op("showDialog", {view: V, config})), st("w" + dialogs, op("dialog.watch", {of: $("d" + dialogs)})), adv(20))
      if (R.chance(0.5)) between.push(key(R.chance(0.5) ? "Enter" : "Escape"), adv(20))
      more = {dialog: tryOf([st(r("ds"), op("dialog.state", {of: $("w" + dialogs)}))], r("ds")), html: op("dialogs.html", {view: V})}
      dialogs++
    } else if (kind == "closeDialog") {
      act.push(dispatch({effects: op("dialog.close", {of: $("d" + (dialogs - 1))})}))
      between.push(idle(), adv(20))
      more = {dialog: tryOf([st(r("ds"), op("dialog.state", {of: $("w" + (dialogs - 1))}))], r("ds")), html: op("dialogs.html", {view: V})}
    } else if (kind == "panels") {
      act.push(dispatch({effects: op("panelList.effect", {of: $("pl"), ctors: ctors.filter(() => R.chance(0.5)).map($)})}), adv(50))
    } else {
      act.push(op("view.focus", {view: V}), adv(20))
    }
    steps.push(st(r("k"), label(kind)), st(r("a"), tryOf(act)), ...between, st(r("r"), tryOf([st(r("rv"), read(more))], r("rv"))))
    outActions.push({kind: $(r("k")), act: $(r("a")), read: $(r("r"))})
  }
  steps.push(st("end", tryOf([st("e0", rec({margins: op("margins", {view: V}), rects: op("gutters.rects", {view: V}),
    editorKids: op("editor.kids", {view: V}), scrollKids: op("scroll.kids", {view: V})}))], "e0")))
  const input: any = {steps, out: {init: $("init"), actions: outActions, end: $("end"), errors: $("errs")},
    case: "combo", variant, seed: SEED + index, note: feats.join(" ")}
  return {input, meta: {before, markersAt}}
}

// --- the known pair, read from a program's input (meta) and output
function hasPair(meta: any, output: any) {
  const blocks: any[] = output?.ok?.init?.ok?.blocks
  if (!blocks) return false
  for (const p of meta.before) {
    if (!meta.markersAt.includes(p)) continue
    for (const b of blocks) {
      if (!Array.isArray(b[4])) continue
      const parts: any[] = b[4]
      if (parts.some(x => x[0] == p && x[1] == p && x[2] == 1) && parts.some(x => x[0] == p && x[2] == 0)) return true
    }
  }
  return false
}

async function main() {
  const t0 = Date.now()
  const b = await openBrowser({crate: "ferrum-view", chunk: "gutter"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, !!process.env.COMBO_OUT)
  const res: Promise<[string, boolean, number, boolean]>[] = []
  for (let i = 0; i < COUNT; i++) {
    const {input, meta} = program(i)
    input.engine = engine
    const id = "F" + String(FIRST_ID + i).padStart(4, "0")
    const out = b.run(input, 60000)
    write(null as any, [], input, out, id)
    res.push(out.then(o => {
      const acts: any[] = o?.ok?.actions ?? []
      const errs = acts.filter(a => a?.act?.error || a?.read?.error).length
      return [id, hasPair(meta, o), errs, !o?.ok] as [string, boolean, number, boolean]
    }, () => [id, false, 0, true] as [string, boolean, number, boolean]))
  }
  const all = await Promise.all(res)
  await b.close()
  const pair = all.filter(x => x[1]).map(x => x[0])
  console.log(`gen-combo: P1 ${pair.length}: ${pair.join(" ")}`)
  console.log(`gen-combo: actions recorded as an error ${all.reduce((n, x) => n + x[2], 0)}; programs an error or a timeout ended ${all.filter(x => x[3]).length}: ${all.filter(x => x[3]).map(x => x[0]).join(" ")}`)
  console.log(`gen-combo: ${((Date.now() - t0) / 1000).toFixed(1)} s`)
  if (all.length != COUNT) throw new Error(`gen-combo: ${all.length} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
