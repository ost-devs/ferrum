// Generator of chunk `heights` (ferrum-view), the combinations generator (docs/parity/ferrum-view/cards/spec-auditor.md
// "heights combination generator"; docs/parity/ferrum-view/plan.md "S4, combinations rollout"; M131 of
// docs/decisions/method.md): programs that each draw several of the features the units of
// mirrors/cm6/view/src/heightmap.ts and viewstate.ts read (HeightOracle, NodeBuilder, the height map's nodes,
// heightRelevantDecoChanges, ViewState.update, measure, getViewport, viewportIsAppropriate, ensureLineGaps,
// computeVisibleRanges, lineBlockAt, lineBlockAtHeight, elementAtHeight, scrollAnchorAt, the scalers) and the
// EditorView members of the viewport, heights and scaling the chunk's ops call, at once, on a short document where
// the drawn features meet at one position (the focal position), then a sequence of 2 to 6 of the chunk's actions and
// reads of their results. Each fixture has item_id null and behaviors []: no behavior row reads it. It appends to
// docs/parity/ferrum-view/fixtures/heights.jsonl after gen-fix-s2.ts's F0727 (fixtureWriter(path, false), ids from
// F0728); oracle/cm6/order.json runs it last in `heights`'s list. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/gen-combo.ts
// With COMBO_OUT=<file> it writes a new file there instead (the same ids), for a run with ORACLE_SEED_SALT set that
// must leave fixtures/heights.jsonl alone. At its end it prints the ids of the programs that have the section's known
// pair, read from each program's output:
//   K  a non-empty inline replaced range in the view's height map (view.WidgetType.estimatedHeight.B1: NodeBuilder.point
//      takes from < to without heightRelevant, heightmap.ts:644, and stores the range as the line's collapsed length,
//      heightmap.ts:651, :700-701): a read of the program (after the mount or after an action) whose map.toString holds
//      a text line with a collapsed length (`line(<length>-<collapsed>`, heightmap.ts:354-355);
// and the count of actions recorded as an error and of programs an error ended (outside every `try`).
//
// Each fixture is a program of interp.ts (its header documents every op), run in the linux page of
// tools/cm6/browser.ts, each program in a fresh document and realm (so heightChangeFlag, heightmap.ts:8, starts false).
// The platform is linux in every program: no unit of the scope reads a platform flag (heightmap.ts and viewstate.ts
// read no member of browser; the dom.ts helpers viewstate.ts calls, getScale, scrollableParents and
// isScrolledToBottom, read none). A view is mounted on <div id="editor"> (with chance 0.95; else built detached) and
// measures only when the clock moves: clock.advance 50 after the mount, view.requestMeasure then clock.advance 16 in
// the actions that measure. Decorations come from one set held in a StateField mapped through each transaction's
// changes (ext.decorationsField, Q188), so that a change that removes or moves a decorated range leaves the set
// valid. Each action runs inside a `try` (mode okValueOrError), so that a step that throws records its error and the
// program goes on; every read of an action's record is itself inside that `try`.
//
// Seed: 20261240 (rng of @harness/lib, reseeded by ORACLE_SEED_SALT): each program draws from rng(SEED + its index).
// Count: COUNT (200) programs, F0728 to F0927, checked at the end.
// Draws per program (each independent unless said):
//   the document: 1 to 5 lines of 0 to 6 characters of one text class (variant): "ascii" (letters and a space), "bmp"
//     (é, ß), "cjk" (中, 16 px), "astral" (U+1D400, U+1F600 among letters), "rtl" (Hebrew and Arabic letters and a
//     space), "combining" (e and U+0301), "tab" (a tab among letters), "mixed" (the characters of all of them, and
//     U+2028 except under the separator U+2028: there it would be a line break the program's model does not count);
//     a line is empty with chance 0.25;
//   the separator: "\n" (0.35); "\r\n" with EditorState.lineSeparator "\r\n" (0.2); "\r\n" written with no
//     lineSeparator (0.15: cm6 splits it, each break one position); a lone "\r" (0.15); U+2028 with
//     EditorState.lineSeparator "\u2028" (0.15);
//   filler lines (0.3): 60 to 200 lines of one character of the class before (0.5) or after the drawn lines, so that
//     the document is taller than the editor and the viewport has edges (VP.Margin 1000 px, viewstate.ts:52);
//   a long line (0.15): the focal line followed by 4100, 4600 or 20500 repetitions of one character of the class, past
//     the line-gap thresholds without wrapping (LG.Margin << 1 = 4000) and with it (LG.MarginWrap << 1 = 20000),
//     viewstate.ts:106-107, :459, :471;
//   the focal position: a code-point boundary of the drawn lines; every drawn position is a boundary within three
//     boundaries of it (a surrogate pair never split; a line break counts as one boundary step);
//   extensions, each with its chance: line wrapping (0.25 EditorView.lineWrapping; else 0.1 a function-valued
//     contentAttributes with the class cm-lineWrapping, which the constructor's guess skips, viewstate.ts:177);
//     direction rtl (0.15, contentAttributes style); an editor height (0.6: 60, 120, 200 or 300 px; else the editor
//     grows and the window scrolls); a theme giving a line class "big" a font size of 28px, with a line decoration of
//     that class on the focal line (0.25); a theme giving the content a padding of 13px (0.15); drawSelection (0.2,
//     nativeSelectionHidden, viewstate.ts:262); a CSS transform scale 0.5, 0.75 or 2 on the editor's parent (0.12,
//     getScale, viewstate.ts:280); focus (0.5); a scrollTo of the config (0.1: EditorView.scrollIntoView at a drawn
//     position, y drawn);
//   decorations, each with its chance, all in one set (sorted by Decoration.set), given to EditorView.decorations, or
//     to EditorView.outerDecorations (0.15): inline point widgets (0.35: one or two, estimatedHeight absent, -1, 3, 5,
//     20 or 40, lineBreaks absent, 0, 1 or 2, a drawn DOM height with chance 0.25, side -1 or 1); a non-empty inline
//     replaced range (0.4, over two different drawn positions; with a widget of estimatedHeight absent, -1, 0, 3 or
//     30 with chance 0.6) (drawn only in a document with two boundaries: an empty non-inclusive replaced range
//     throws, decoration.ts:354-355); a block widget at the focal line's start (side -1) or end (side 1) (0.25,
//     estimatedHeight absent, -1, 10, 60 or 1500, a DOM height 5, 40 or 1200 with chance 0.4); a block replaced
//     range over the focal line, or it and the next (0.1, with a block widget with chance 0.5); a mark over two
//     different drawn positions (0.2; the same condition as the replaced range);
//   the selection: with chance 0.6, a dispatch after the mount of 1 to 3 ranges (cursors with chance 0.5, assoc -1,
//     0 or 1; EditorState keeps the main range only: no op of the chunk installs allowMultipleSelections, and the
//     scope's units read selection.main only, viewstate.ts:198, :261, :465);
//   the actions: 2 to 6, each one of change (an insertion, a deletion of two drawn positions' range or a replacement
//     of it, with chance 0.3 a cursor at the change's end and with chance 0.2 a scrollIntoView effect in the same
//     dispatch; an inserted line break is written as the program's separator under a lineSeparator facet, where a
//     lone "\n" would stay inside a line, and as "\n", "\r\n" or "\r" otherwise), select (1 to 3 ranges), scroll
//     into view (a drawn position, the document's start or its end, y absent, "start", "end", "center" or
//     "nearest"), measure, scroll (the view's scroller or the window to 0, 50, 300, 1000 or 3000 px, then a measure),
//     resize (the editor's parent to a width of 200 or 800 px or a height of 100 or 700 px, then a measure),
//     reconfigure (an appended lineWrapping, rtl direction, a content font size of 24px or a content padding of 7px),
//     focus, blur (then 20 ms of the clock), print (printing set, a measure, printing cleared and a measure requested,
//     as DOMObserver.onPrint does, domobserver.ts:161-168).
// Each read (after the mount and after each action): the action's kind (a label), the viewport, the visible ranges,
// the viewports, the content height, the height map's toString, the line block at the focal position (mapped through
// the program's changes, as the generator tracks the document), the line block and the element at a drawn height
// (each in `capture`), the line gaps, the count of viewport line blocks, the ViewState fields pixelViewport, inView,
// paddingTop, scaleY, editorHeight, scrollAnchorPos, mustMeasureContent, mustEnforceCursorAssoc,
// defaultTextDirection, scrollTarget, and the oracle's fields.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: empty lines, an empty document (every line empty), an empty insertion, a deletion of a whole range;
//   single element / many: one to five lines with 60 to 200 filler lines, one or two inline widgets, one to three
//     selection ranges, two to six actions;
//   equal and duplicate elements: two inline widgets at one position, a mark and a replaced range over the same
//     positions, the same action drawn twice in a row;
//   adjacent, overlapping, nested: widgets, replaced ranges, marks, block widgets and selections drawn within three
//     boundaries of one position, so they touch, overlap or nest; a block widget beside a replaced range on its line;
//   unsorted input: ranges with anchor after head, decorations given unsorted (Decoration.set sorts);
//   boundaries: the document's start and end, line starts and ends, heights 0 and past the content, the line-gap
//     thresholds (4100 and 20500 against 4000 and 20000);
//   consumer and extreme values: estimatedHeight -1, 0, 3, 5 (relevantWidgetHeight, heightmap.ts:626), 1500; every
//     ScrollStrategy y; scales 0.5, 0.75, 2;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the variants and separators above;
//   100 times the typical size: not applicable (the generator crosses features on short documents where they meet;
//     the long line and the filler lines are the size the features need).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng} from "@harness/lib"

const FIXTURES = process.env.COMBO_OUT || "docs/parity/ferrum-view/fixtures/heights.jsonl"
const SEED = 20261240
const FIRST_ID = 728
const COUNT = 200

// --- program builders
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const adv = (ms: number) => op("clock.advance", {ms})
const rec = (o: any) => op("record", {of: o})
const label = (text: string) => op("label", {text})
const measure = () => [op("view.requestMeasure", {view: V}), adv(16)]
const info = (e: any) => op("capture", {do: op("block.info", {of: e})})
const vsGet = (field: string) => op("vs.get", {view: V, field})

const CLASSES: Record<string, string[]> = {
  ascii: ["a", "b", "c", " "],
  bmp: ["é", "ß", "a"],
  cjk: ["中", "文", "a"],
  astral: ["\u{1D400}", "\u{1F600}", "a", "b"],
  rtl: ["\u05D0", "\u05D1", "\u0628", " "],
  combining: ["e", "\u0301", "a", " "],
  tab: ["\t", "a", "b"],
}
CLASSES.mixed = [...new Set(Object.values(CLASSES).flat()), "\u2028"]
const VARIANTS = Object.keys(CLASSES)
const HEIGHTS = [0, 15, 40, 100, 400, 1600]
const isHigh = (c: number) => c >= 0xd800 && c < 0xdc00
const isLow = (c: number) => c >= 0xdc00 && c < 0xe000

/** One program drawn from rng(SEED + index). The generator keeps cm6's document as `flat`: its lines joined by "\n",
 * so that each break is one position, as in cm6's Text. */
function program(index: number) {
  const R = rng(SEED + index)
  const variant = R.pick(VARIANTS)
  const sepDraw = R.next()
  const sepKind = sepDraw < 0.35 ? "lf" : sepDraw < 0.55 ? "crlf-facet" : sepDraw < 0.7 ? "crlf-text" : sepDraw < 0.85 ? "cr" : "u2028sep"
  const written = sepKind == "lf" ? "\n" : sepKind == "cr" ? "\r" : sepKind == "u2028sep" ? "\u2028" : "\r\n"
  const alphabet = sepKind == "u2028sep" ? CLASSES[variant].filter(c => c != "\u2028") : CLASSES[variant]
  const nLines = 1 + R.int(5)
  const lines: string[] = []
  for (let i = 0; i < nLines; i++) {
    let s = ""
    if (!R.chance(0.25)) { const n = 1 + R.int(6); for (let j = 0; j < n; j++) s += R.pick(alphabet) }
    lines.push(s)
  }
  // the focal position: a code-point boundary of the drawn lines (before the filler and the long run are placed)
  const bounds: number[] = [], lineOf: number[] = []
  {
    let at = 0
    lines.forEach((l, i) => { let o = 0; for (const ch of l) { bounds.push(at + o); lineOf.push(i); o += ch.length } bounds.push(at + l.length); lineOf.push(i); at += l.length + 1 })
  }
  const fi = R.int(bounds.length)
  const focalLine = lineOf[fi]
  let focal = bounds[fi]
  const feats: string[] = [sepKind]
  // filler lines and the long run
  const filler = R.chance(0.3) ? {n: 60 + R.int(141), before: R.chance(0.5), ch: R.pick(alphabet.filter(c => c != " " && c != "\u0301" && c != "\t")) || "a"} : null
  const longRun = R.chance(0.15) ? {n: R.pick([4100, 4600, 20500]), ch: R.pick(alphabet.filter(c => c != "\u2028"))} : null
  // the document's pieces: the drawn lines, with the long run after the focal line's text, and the filler
  const lineStartIn = (k: number) => lines.slice(0, k).reduce((s, l) => s + l.length + 1, 0)
  const bodyBefore = lines.slice(0, focalLine + 1).join(written)
  const bodyAfter = focalLine + 1 < lines.length ? written + lines.slice(focalLine + 1).join(written) : ""
  const pieces: any[] = []
  let flat = lines.join("\n")
  if (filler) {
    feats.push(filler.before ? "fillerBefore" : "fillerAfter")
    const unitBefore = filler.ch + written, unitAfter = written + filler.ch
    if (filler.before) {
      pieces.push(op("repeat", {text: unitBefore, count: filler.n}))
      flat = (filler.ch + "\n").repeat(filler.n) + flat
      focal += (filler.ch.length + 1) * filler.n
    }
  }
  const shift = filler && filler.before ? (filler.ch.length + 1) * filler.n : 0
  pieces.push(bodyBefore)
  if (longRun) {
    feats.push("longLine" + longRun.n)
    pieces.push(op("repeat", {text: longRun.ch, count: longRun.n}))
    const at = shift + lineStartIn(focalLine) + lines[focalLine].length
    flat = flat.slice(0, at) + longRun.ch.repeat(longRun.n) + flat.slice(at)
  }
  if (bodyAfter) pieces.push(bodyAfter)
  if (filler && !filler.before) { pieces.push(op("repeat", {text: written + filler.ch, count: filler.n})); flat = flat + ("\n" + filler.ch).repeat(filler.n) }
  const doc = pieces.length == 1 && typeof pieces[0] == "string" ? pieces[0] : op("concat", {of: pieces})

  // positions on the current document `flat`
  const back = (p: number) => p <= 0 ? 0 : (p >= 2 && isLow(flat.charCodeAt(p - 1)) && isHigh(flat.charCodeAt(p - 2)) ? p - 2 : p - 1)
  const fwd = (p: number) => p >= flat.length ? flat.length : (isHigh(flat.charCodeAt(p)) && isLow(flat.charCodeAt(p + 1)) ? p + 2 : p + 1)
  const near = () => { let p = focal; const k = R.int(7) - 3; for (let i = 0; i < Math.abs(k); i++) p = k < 0 ? back(p) : fwd(p); return p }
  const pair = (): [number, number] => {
    let a = near(), b = near()
    if (a == b) b = fwd(a) != a ? fwd(a) : back(a)
    return [a, b]
  }
  const sorted = (x: [number, number]): [number, number] => x[0] <= x[1] ? x : [x[1], x[0]]
  const lineStart = (p: number) => p == 0 ? 0 : flat.lastIndexOf("\n", p - 1) + 1  // lastIndexOf reads a negative index as 0
  const lineEnd = (p: number) => { const e = flat.indexOf("\n", p); return e < 0 ? flat.length : e }
  const twoBounds = flat.length > 0

  // extensions
  const ext: any[] = []
  const pre: any[] = []
  if (sepKind == "crlf-facet") ext.push(op("ext.lineSeparator", {sep: "\r\n"}))
  if (sepKind == "u2028sep") ext.push(op("ext.lineSeparator", {sep: "\u2028"}))
  if (R.chance(0.25)) { ext.push(op("ext.lineWrapping")); feats.push("lineWrapping") }
  else if (R.chance(0.1)) { ext.push(op("ext.contentAttributes", {attrs: {class: "cm-lineWrapping"}, asFunction: true})); feats.push("lineWrappingFn") }
  if (R.chance(0.15)) { ext.push(op("ext.contentAttributes", {attrs: {style: "direction: rtl"}})); feats.push("rtl") }
  if (R.chance(0.6)) { const px = R.pick([60, 120, 200, 300]); ext.push(op("ext.height", {px})); feats.push("height" + px) }
  const big = R.chance(0.25)
  if (big) { ext.push(op("ext.theme", {spec: {".big": {fontSize: "28px"}}})); feats.push("bigLine") }
  if (R.chance(0.15)) { ext.push(op("ext.theme", {spec: {".cm-content": {padding: "13px 0"}}})); feats.push("padding") }
  if (R.chance(0.2)) { ext.push(op("ext.drawSelection")); feats.push("drawSelection") }
  if (R.chance(0.12)) {
    const s = R.pick(["0.5", "0.75", "2"])
    pre.push(op("page.style", {prop: "transform", value: `scale(${s})`}), op("page.style", {prop: "transformOrigin", value: "0 0"}))
    feats.push("scale" + s)
  }
  const focused = R.chance(0.5)
  if (focused) feats.push("focused")
  const Y = () => R.pick([undefined, "start", "end", "center", "nearest"])
  const scrollEffect = (pos: number) => { const y = Y(); return op("effect.scrollIntoView", y === undefined ? {pos} : {pos, y}) }
  const scrollTo = R.chance(0.1) ? scrollEffect(R.pick([near(), 0, flat.length])) : null
  if (scrollTo) feats.push("scrollTo")

  // decorations
  const ranges: any[] = []
  let wk = 0
  const widget = (spec: any) => op("widget", {key: "w" + wk++, ...spec})
  const opt = (k: string, xs: any[]) => { const x = R.pick(xs); return x === undefined ? {} : {[k]: x} }
  if (R.chance(0.35)) {
    const n = 1 + R.int(2)
    for (let i = 0; i < n; i++) {
      const w = widget({...opt("estimatedHeight", [undefined, -1, 3, 5, 20, 40]), ...opt("lineBreaks", [undefined, 0, 1, 2]),
        ...(R.chance(0.25) ? {domHeight: R.pick([8, 30])} : {})})
      ranges.push(op("deco.range", {of: op("deco.widget", {widget: w, side: R.pick([-1, 1])}), from: near()}))
    }
    feats.push("inlineWidgets")
  }
  if (R.chance(0.4) && twoBounds) {
    const [f, t] = sorted(pair())
    const spec = R.chance(0.6) ? {widget: widget(opt("estimatedHeight", [undefined, -1, 0, 3, 30]))} : {}
    ranges.push(op("deco.range", {of: op("deco.replace", spec), from: f, to: t}))
    feats.push("inlineReplace")
  }
  if (R.chance(0.25)) {
    const w = widget({block: true, ...opt("estimatedHeight", [undefined, -1, 10, 60, 1500]), ...(R.chance(0.4) ? {domHeight: R.pick([5, 40, 1200])} : {})})
    const before = R.chance(0.5)
    ranges.push(op("deco.range", {of: op("deco.widget", {widget: w, block: true, side: before ? -1 : 1}), from: before ? lineStart(focal) : lineEnd(focal)}))
    feats.push("blockWidget")
  }
  if (R.chance(0.1)) {
    const f = lineStart(focal), e1 = lineEnd(focal)
    const t = R.chance(0.5) && e1 < flat.length ? lineEnd(e1 + 1) : e1
    const spec: any = {block: true}
    if (R.chance(0.5)) spec.widget = widget({block: true, ...opt("estimatedHeight", [undefined, 20, 80])})
    ranges.push(op("deco.range", {of: op("deco.replace", spec), from: f, to: t}))
    feats.push("blockReplace")
  }
  if (R.chance(0.2) && twoBounds) {
    const [f, t] = sorted(pair())
    ranges.push(op("deco.range", {of: op("deco.mark", {class: "mk"}), from: f, to: t}))
    feats.push("mark")
  }
  if (big) ranges.push(op("deco.range", {of: op("deco.line", {class: "big"}), from: lineStart(focal)}))
  if (ranges.length) {
    // given unsorted: Decoration.set sorts them (sort true)
    for (let i = ranges.length - 1; i > 0; i--) { const j = R.int(i + 1); [ranges[i], ranges[j]] = [ranges[j], ranges[i]] }
    const outer = R.chance(0.15)
    ext.push(op("ext.decorationsField", {set: op("deco.set", {of: ranges, sort: true}), ...(outer ? {outer: true} : {})}))
    if (outer) feats.push("outer")
  }

  const selection = (cursorChance: number) => {
    const n = 1 + R.int(3), rs: any[] = []
    for (let i = 0; i < n; i++) {
      if (R.chance(cursorChance)) rs.push(op("selection.cursor", {pos: near(), assoc: R.pick([-1, 0, 1])}))
      else { const [a, h] = pair(); rs.push(op("selection.range", {anchor: a, head: h})) }
    }
    return op("selection.create", {ranges: rs})
  }
  const mount = !R.chance(0.05)
  if (!mount) feats.push("detached")
  const steps: any[] = [...pre,
    st("v", op("view.new", {doc, extensions: ext, mount, ...(scrollTo ? {scrollTo} : {})})), adv(50)]
  if (focused) steps.push(op("view.focus", {view: V}), adv(20))
  if (R.chance(0.6)) { steps.push(op("view.dispatch", {view: V, selection: selection(0.5)})); feats.push("selection") }

  const reads = (kind: string, i: number | string) => {
    const r = (x: string) => x + i
    const h = R.pick(HEIGHTS)
    const fields = ["pixelViewport", "inView", "paddingTop", "scaleY", "editorHeight", "scrollAnchorPos", "mustMeasureContent",
      "mustEnforceCursorAssoc", "defaultTextDirection", "scrollTarget"]
    return [st(r("x"), rec({
      kind: label(kind), viewport: op("view.viewport", {view: V}), visible: op("view.visibleRanges", {view: V}),
      viewports: op("vs.viewports", {view: V}), contentHeight: op("view.get", {view: V, member: "contentHeight"}),
      map: op("map.toString", {of: op("vs.heightMap", {view: V})}),
      focalLine: info(op("view.lineBlockAt", {view: V, pos: focal})),
      atHeight: info(op("view.lineBlockAtHeight", {view: V, height: h})),
      elementAt: info(op("view.elementAtHeight", {view: V, height: h})),
      gaps: op("vs.lineGaps", {view: V}), blocks: op("count", {of: op("view.viewportLineBlocks", {view: V})}),
      fields: rec(Object.fromEntries(fields.map(f => [f, vsGet(f)]))),
      oracle: op("oracle.fields", {of: op("vs.oracle", {view: V})}),
    }))]
  }
  steps.push(...reads("mount", "init"))
  const outActions: any[] = []
  const nActs = 2 + R.int(5)
  const breaks = sepKind == "crlf-facet" ? ["\r\n"] : sepKind == "u2028sep" ? ["\u2028"] : ["\n", "\r\n", "\r"]
  const norm = (t: string) => sepKind == "crlf-facet" ? t.split("\r\n").join("\n") : sepKind == "u2028sep" ? t.split("\u2028").join("\n") : t.replace(/\r\n?/g, "\n")
  const kinds = ["change", "change", "select", "scrollIntoView", "measure", "measure", "scroll", "resize", "reconfigure", "focus", "blur", "print"]
  const acts: string[] = []
  for (let i = 0; i < nActs; i++) {
    const kind = R.pick(kinds)
    acts.push(kind)
    const inner: any[] = []
    if (kind == "change") {
      const t = R.next()
      let from: number, to: number
      if (t < 0.4 || !twoBounds) { from = to = near() } else { [from, to] = sorted(pair()) }
      const B = R.pick(breaks)
      const insert = t >= 0.4 && t < 0.7 && twoBounds ? "" : R.pick(["x", "", "é", "\u{1D400}", "\t", "中", "ab", B, "p" + B + "q", "p" + B + "q" + B + "r"])
      const spec: any = {view: V, changes: insert ? {from, to, insert} : {from, to}}
      const ins = norm(insert)
      // the program's model of cm6's document, and the focal position mapped (to the change's start inside it)
      flat = flat.slice(0, from) + ins + flat.slice(to)
      focal = focal >= to ? focal + ins.length - (to - from) : focal > from ? from : focal
      if (R.chance(0.3)) spec.selection = op("selection.cursor", {pos: from + ins.length})
      if (R.chance(0.2)) spec.effects = [scrollEffect(from)]
      inner.push(op("view.dispatch", spec))
    } else if (kind == "select") {
      inner.push(op("view.dispatch", {view: V, selection: selection(0.5)}))
    } else if (kind == "scrollIntoView") {
      inner.push(op("view.dispatch", {view: V, effects: [scrollEffect(R.pick([near(), near(), 0, flat.length]))]}))
    } else if (kind == "measure") {
      inner.push(...measure())
    } else if (kind == "scroll") {
      const y = R.pick([0, 50, 300, 1000, 3000])
      inner.push(R.chance(0.6) ? op("view.scroll", {view: V, top: y}) : op("page.scrollTo", {y}), ...measure())
    } else if (kind == "resize") {
      const [prop, value] = R.pick([["width", "200px"], ["width", "800px"], ["height", "100px"], ["height", "700px"]])
      inner.push(op("page.style", {prop, value}), ...measure())
    } else if (kind == "reconfigure") {
      const e = R.pick([op("ext.lineWrapping"), op("ext.contentAttributes", {attrs: {style: "direction: rtl"}}),
        op("ext.theme", {spec: {".cm-content": {fontSize: "24px"}}}), op("ext.theme", {spec: {".cm-content": {padding: "7px 0"}}})])
      inner.push(op("view.dispatch", {view: V, effects: [op("effect.appendConfig", {ext: e})]}))
    } else if (kind == "focus") {
      inner.push(op("view.focus", {view: V}), adv(20))
    } else if (kind == "blur") {
      inner.push(op("view.blur", {view: V}), adv(20))
    } else {
      inner.push(op("vs.set", {view: V, field: "printing", value: true}), ...measure(),
        op("vs.set", {view: V, field: "printing", value: false}), op("view.requestMeasure", {view: V}))
    }
    inner.push(...reads(kind, i))
    steps.push(st("a" + i, op("try", {steps: inner, mode: "okValueOrError", result: "x" + i})))
    outActions.push($("a" + i))
  }
  const input: any = {steps, out: {init: $("xinit"), actions: outActions},
    case: "combo", variant, seed: SEED + index, note: [...feats, "actions:" + acts.join(",")].join(" ")}
  return {input}
}

// --- the known pair and the errors, read from a program's output
const COLLAPSED = /line\(\d+-\d+/
function readOut(output: any) {
  const res = {K: false, actionErrors: 0, programError: false, timeout: false}
  if (!output || output.timeout) { res.timeout = true; return res }
  if (output.error) { res.programError = true; return res }
  const o = output.ok
  const maps: string[] = [o.init?.map]
  for (const a of o.actions) {
    if (a && a.error) res.actionErrors++
    else if (a && a.ok && typeof a.ok == "object") maps.push(a.ok.map)
  }
  res.K = maps.some(m => typeof m == "string" && COLLAPSED.test(m))
  return res
}

async function main() {
  const t0 = Date.now()
  const b = await openBrowser({crate: "ferrum-view", chunk: "heights"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, !!process.env.COMBO_OUT)
  const outs: Promise<[string, any]>[] = []
  for (let i = 0; i < COUNT; i++) {
    const {input} = program(i)
    input.engine = engine
    const id = "F" + String(FIRST_ID + i).padStart(4, "0")
    const out = b.run(input, 60000)
    write(null as any, [], input, out, id)
    outs.push(out.then(o => [id, readOut(o)] as [string, any], () => [id, {programError: true}] as [string, any]))
  }
  const all = await Promise.all(outs)
  await b.close()
  const ids = all.filter(([, r]) => r.K).map(([id]) => id)
  console.log(`gen-combo: K ${ids.length}: ${ids.join(" ")}`)
  const acts = all.reduce((s, [, r]) => s + (r.actionErrors || 0), 0)
  const progs = all.filter(([, r]) => r.programError).map(([id]) => id)
  const tos = all.filter(([, r]) => r.timeout).map(([id]) => id)
  console.log(`gen-combo: actions recorded as an error ${acts}; programs an error ended ${progs.length}: ${progs.join(" ")}; timeouts ${tos.length}: ${tos.join(" ")}`)
  console.log(`gen-combo: ${((Date.now() - t0) / 1000).toFixed(1)} s`)
  if (all.length != COUNT) throw new Error(`gen-combo: ${all.length} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
