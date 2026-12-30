// Combination generator of chunk `motion` (ferrum-view) (docs/parity/ferrum-view/cards/spec-auditor.md "motion
// combination generator"; docs/parity/ferrum-view/plan.md "S4, combinations rollout"; M131 of
// docs/decisions/method.md): programs that each draw several of the features the units of
// mirrors/cm6/view/src/bidi.ts and cursor.ts and the chunk's EditorView members of motion, coordinates and direction
// read (moveByChar, moveByGroup, moveToLineBoundary, moveVertically, visualLineSide, posAtCoords,
// posAndSideAtCoords, coordsAtPos, coordsForChar, textDirection, textDirectionAt, bidiSpans, perLineTextDirection,
// bidiIsolatedRanges, atomicRanges through skipAtoms) at once, on a short document where the drawn features meet at one
// position (the focal position), then a sequence of the chunk's actions, each followed by a read of its result. Each
// fixture has item_id null and behaviors []: no behavior row reads it. It appends to
// docs/parity/ferrum-view/fixtures/motion.jsonl after gen-fix-s2.ts's F0319 (fixtureWriter(path, false), ids from
// F0320); oracle/cm6/order.json runs it last in `motion`'s list. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/motion/gen-combo.ts
// With COMBO_OUT=<file> it writes a new file there instead (the same ids), for a run with ORACLE_SEED_SALT set that
// must leave fixtures/motion.jsonl alone. At its end it prints the number of actions recorded as an error, the number
// of programs an error ended (an output {"error": ...}) or the page stopped ({"timeout": ...}), and the ids of the
// programs whose actions include an error.
//
// Each fixture is a program of interp.ts (its header documents every op; ext.decoField was added for this generator),
// run in the linux, safari or gecko page of tools/cm6/browser.ts, each program in a fresh document and realm, so
// bidi.ts's module state (the string movedOver, the arrays types and BracketStack) starts as a page load leaves it.
// Every decoration and atomic range a program draws is held by ext.decoField, a StateField that maps its set through
// each transaction's changes (Q188), so that a change action leaves them on the text they were drawn on. The
// generator keeps a model of the document (each change applied to it, a line break counted as one position as cm6's
// Text counts it), so that every position an action draws is a code point boundary of the document as it is then.
// Each action runs inside a `try` (mode okValueOrError), so that a step that throws (an item read of a null
// coordsAtPos, a position cm6 refuses) records its error and the program goes on.
//
// Seed: 20261260 (rng of @harness/lib, reseeded by ORACLE_SEED_SALT): each program draws from rng(SEED + its index).
// Count: COUNT (200) programs, F0320 to F0519, checked at the end.
// Draws per program (each independent unless said):
//   platform: linux (0.6), safari (0.2) or gecko (0.2) (TextTile.coordsIn reads browser.chrome, browser.gecko and
//     browser.safari, mirrors/cm6/view/src/tile.ts:413, :423);
//   the document: 1 to 4 lines of 0 to 7 characters of one text class (variant), a line empty with chance 0.25:
//     "ascii" (letters, space, period, hyphen), "bmp" (é, 中, ß), "astral" (U+1D400, U+1F600 among letters), "rtl"
//     (Hebrew letters and a space), "arabic" (Arabic letters, the Arabic-Indic digit U+0661, a space), "combining"
//     (e and U+0301), "bidi" (Latin and Hebrew letters, European digits, parentheses, "!" and a space: brackets and
//     weak types for computeOrder), "tab" (letters, a tab and a space), "mixed" (the characters of all of them);
//   the separator: "\n" (0.4); "\r\n" with EditorState.lineSeparator "\r\n" (0.2); "\r\n" written into the document
//     with no lineSeparator (0.15: cm6 splits it); a lone "\r" (0.15); U+2028 with EditorState.lineSeparator U+2028
//     (0.1); the text classes hold none of these characters, so the document's lines are the drawn lines;
//   the focal position: a code point boundary of the document; every drawn position is a boundary within three
//     boundaries of it;
//   the editor's direction: a theme giving .cm-content direction rtl (0.3), held in a compartment that a reconfigure
//     action toggles;
//   line wrapping (0.35) with a theme giving the editor a width of 5em or 8em (the width alone, without wrapping, with
//     chance 0.15), held in a second compartment that a resize action changes;
//   EditorView.perLineTextDirection (0.25); a line decoration with attribute dir "rtl" or "ltr" on the focal line
//     (0.15); lineNumbers (0.1); languageData wordChars "-", "é" or U+05D0 (0.1);
//   a theme giving the class "big" a font size of 200% (0.2), and then a line decoration of class big on the focal line
//     (0.5) or a mark of class big over one or two characters at the focal position (0.5);
//   isolates (0.3): one or two marks of ext.isolates' kinds "ltr", "rtl", "auto" or "dirAttr" over drawn ranges near
//     the focal position, the field given to EditorView.bidiIsolatedRanges with chance 0.75 (else drawn only);
//   an inline point widget at a drawn position, side -1 or 1 (0.2); a block widget of height 10 or 30 px at the focal
//     line's start (side -1) or end (side 1) (0.12); a replaced range near the focal position (0.15), its widget none,
//     inline or one with lineBreaks 1;
//   atomic ranges (0.2): one or two marks over drawn ranges in a field given to EditorView.atomicRanges; and, when
//     the decoration field has a widget or a replaced range, that field also given to atomicRanges (0.3);
//   the view's initial selection: one range at drawn positions (a cursor with chance 0.5).
//   A draw conditioned on another, only to keep a program valid: a replaced range, a mark, an isolate and an atomic
//     range are drawn only on a document with two boundaries or more (cm6 throws on an empty mark or replaced range,
//     decoration.ts:299, :355); a range's two ends are made different when the document allows it.
// The actions: 2 to 6, each one of
//   char (moveByChar forward or backward from a drawn start, with a `by` predicate fn.by of 1 to 3 steps with chance
//     0.2), group (moveByGroup), boundary (moveToLineBoundary, includeWrap absent, true or false), vertical
//     (moveVertically, distance absent, @codemirror/commands' page height or 5 or 40 px), walk (view.walk of
//     moveByChar, moveByGroup or moveVertically, at most 16 steps), coords (coordsAtPos with side -1 or 1,
//     coordsForChar and textDirectionAt at one drawn position), point (posAndSideAtCoords, precise absent or false,
//     and posAtCoords precise true and false, at a point computed in the program from coordsAtPos of a drawn position
//     plus a drawn dx and dy), spans (bidiSpans of the focal line, visualLineSide at both ends, textDirection), order
//     (computeOrder of the focal line's text with drawn isolates in either direction, and moveVisually walked over it
//     from a drawn offset), change (a dispatched change: an insertion of 1 to 3 characters of the class or of the
//     separator, a deletion or a replacement of a drawn range), reconfigure (the direction compartment toggled),
//     resize (the width compartment set to another of no width, 5em, 8em, each with wrapping drawn), measure
//     (view.requestMeasure), scroll (scrollTop set to 0, 20 or 200, then a measure), skip (skipAtomsForSelection of a
//     drawn selection of 1 to 3 ranges and skipAtomicRanges of a drawn position and bias, over the atomic ranges drawn
//     for the program, or drawn ranges when it has none, as data in the current document);
//   after change, reconfigure and resize, the clock moves 20 ms with chance 0.8 (else the next action reads the view
//   before it measures); after measure and scroll it moves 20 ms.
//   A start is a cursor at a drawn position (assoc -1, 0 or 1; bidiLevel 0 or 1 with chance 0.15; goalColumn 0 or 30
//   with chance 0.1), a range between two drawn positions (either order) or an undirectional range.
// Each action's record: its kind (a label) and the values its reads give (range.props of every range returned, rects
//   of coordsAtPos and coordsForChar, spans, the layout after change, reconfigure, resize, measure and scroll).
// The output: init (the layout and textDirection after mounting), actions, the predicate log, final (the layout and
//   textDirection after the last action).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: empty lines, an empty document (every line empty), deletions that empty a line;
//   single element / many: one to four lines, one or two isolates, widgets and atomic ranges, one to three selection
//     ranges, two to six actions;
//   equal and duplicate elements: ranges drawn at one position (merged by EditorSelection.create), the same motion
//     drawn twice, walks that return the range they were given;
//   adjacent, overlapping, nested: isolates, marks, widgets, replaced and atomic ranges drawn within three boundaries
//     of one position, so they touch, overlap or nest;
//   unsorted input: ranges with anchor after head, isolates and decorations given in drawn order (Decoration.set sorts);
//   boundaries: the document's start and end, line starts and ends, wrap points, points left and right of the content;
//   consumer and extreme values: the page height @codemirror/commands passes to moveVertically, a `by` predicate as
//     @codemirror/commands' byGroup and its moveBySubword use, wordChars of a language;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the variants above; "\r\n" and lone "\r" separators;
//     U+2028 as the configured separator;
//   100 times the typical size: not applicable (the generator crosses features on short documents where they meet;
//     bidiSpans' MaxBidiLine of 4096 is crossed by gen-2.ts).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng} from "@harness/lib"

const FIXTURES = process.env.COMBO_OUT || "docs/parity/ferrum-view/fixtures/motion.jsonl"
const SEED = 20261260
const FIRST_ID = 320
const COUNT = 200

// --- program builders (as in gen-s4-2.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const adv = (ms: number) => op("clock.advance", {ms})
const rec = (of: Record<string, any>) => op("record", {of})
const label = (text: string) => op("label", {text})
const get = (e: any, ...keys: (string | number)[]) => keys.reduce((x, k) => op("item", {of: x, index: k}), e)
const add = (...of: any[]) => op("add", {of})
const half = (a: any, b: any) => op("div", {a: add(a, b), b: 2})
const rp = (e: any) => op("range.props", {of: e})
const theme = (spec: any) => op("ext.theme", {spec})
const layout = () => op("view.layout", {view: V})

const CLASSES: Record<string, string[]> = {
  ascii: ["a", "b", "c", " ", ".", "-"],
  bmp: ["é", "中", "ß", "a"],
  astral: ["\u{1D400}", "\u{1F600}", "a", "b"],
  rtl: ["\u05D0", "\u05D1", "\u05D2", " "],
  arabic: ["\u0627", "\u0628", "\u0661", " "],
  combining: ["e", "\u0301", "a", " "],
  bidi: ["a", "b", "\u05D0", "\u05D1", "1", "2", "(", ")", "!", " "],
  tab: ["a", "b", "\t", " "],
}
CLASSES.mixed = [...new Set(Object.values(CLASSES).flat())]
const VARIANTS = Object.keys(CLASSES)
const ISO_KINDS = ["ltr", "rtl", "auto", "dirAttr"]
const WIDTHS = [null, "5em", "8em"]

/** One program drawn from rng(SEED + index). */
function program(index: number) {
  const R = rng(SEED + index)
  const pd = R.next()
  const platform = pd < 0.6 ? "linux" : pd < 0.8 ? "safari" : "gecko"
  const variant = R.pick(VARIANTS), alphabet = CLASSES[variant]
  const nLines = 1 + R.int(4)
  const lines0: string[] = []
  for (let i = 0; i < nLines; i++) {
    let s = ""
    if (!R.chance(0.25)) { const n = 1 + R.int(7); for (let j = 0; j < n; j++) s += R.pick(alphabet) }
    lines0.push(s)
  }
  const sd = R.next()
  const sepKind = sd < 0.4 ? "lf" : sd < 0.6 ? "crlf-facet" : sd < 0.75 ? "crlf-text" : sd < 0.9 ? "cr" : "u2028-facet"
  const written = sepKind == "lf" ? "\n" : sepKind == "cr" ? "\r" : sepKind == "u2028-facet" ? "\u2028" : "\r\n"
  const doc = lines0.join(written)

  // --- the model of cm6's document: `flat` holds it with "\n" for each line break (one position, as Text counts it)
  let flat = lines0.join("\n")
  let bounds: number[] = [], lineOf: number[] = [], lines: string[] = []
  const reindex = () => {
    lines = flat.split("\n"); bounds = []; lineOf = []
    let at = 0
    lines.forEach((l, i) => {
      let o = 0
      for (const ch of l) { bounds.push(at + o); lineOf.push(i); o += ch.length }
      bounds.push(at + l.length); lineOf.push(i)
      at += l.length + 1
    })
  }
  reindex()
  let focal = bounds[R.int(bounds.length)]
  const fIndex = () => { let best = 0; bounds.forEach((b, k) => { if (Math.abs(b - focal) < Math.abs(bounds[best] - focal)) best = k }); return best }
  const near = () => { const fi = fIndex(); const k = Math.min(bounds.length - 1, Math.max(0, fi - 3 + R.int(7))); return bounds[k] }
  const pair = (): [number, number] => {
    let a = near(), b = near()
    if (a == b) { const k = bounds.indexOf(a); b = bounds[k + 1 < bounds.length ? k + 1 : Math.max(0, k - 1)] }
    return [a, b]
  }
  const sorted = (x: [number, number]): [number, number] => x[0] <= x[1] ? x : [x[1], x[0]]
  const nonEmpty = () => bounds.length > 1
  const focalLine = () => lineOf[fIndex()]
  const lineStart = (n: number) => { let s = 0; for (let i = 0; i < n; i++) s += lines[i].length + 1; return s }

  // --- extensions
  const feats: string[] = [sepKind]
  const ext: any[] = []
  if (sepKind == "crlf-facet") ext.push(op("ext.lineSeparator", {value: "\r\n"}))
  if (sepKind == "u2028-facet") ext.push(op("ext.lineSeparator", {value: "\u2028"}))
  const RTL = theme({".cm-content": {direction: "rtl"}})
  let rtl = R.chance(0.3)
  if (rtl) feats.push("rtl")
  ext.push(op("compartment.of", {comp: $("cDir"), ext: rtl ? RTL : op("list", {of: []})}))
  const wrapExt = (wrap: boolean, width: string | null) => op("list", {of: [...(wrap ? [op("ext.lineWrapping")] : []), ...(width ? [theme({"&": {width}})] : [])]})
  let wrap = R.chance(0.35), width: string | null = wrap ? R.pick(["5em", "8em"]) : R.chance(0.15) ? R.pick(["5em", "8em"]) : null
  if (wrap) feats.push("lineWrapping")
  if (width) feats.push("width-" + width)
  ext.push(op("compartment.of", {comp: $("cWrap"), ext: wrapExt(wrap, width)}))
  if (R.chance(0.25)) { ext.push(op("ext.perLine", {value: true})); feats.push("perLine") }
  if (R.chance(0.1)) { ext.push(op("ext.lineNumbers")); feats.push("lineNumbers") }
  if (R.chance(0.1)) { ext.push(op("ext.wordChars", {chars: R.pick(["-", "é", "\u05D0"])})); feats.push("wordChars") }
  const decos: any[] = []
  let isolated = false
  if (R.chance(0.15)) { decos.push(["line", lineStart(focalLine()), null, R.pick(["rtl", "ltr"])]); feats.push("lineDir") }
  if (R.chance(0.2)) {
    ext.push(theme({".big": {fontSize: "200%"}})); feats.push("big")
    if (R.chance(0.5) || !nonEmpty()) decos.push(["line", lineStart(focalLine()), "big", null])
    else { const k = bounds.indexOf(focal), j = Math.min(bounds.length - 1, k + 1 + R.int(2)); if (bounds[j] != focal) decos.push(["mark", ...sorted([focal, bounds[j]]), "big"]); else decos.push(["mark", ...sorted(pair()), "big"]) }
  }
  if (R.chance(0.3) && nonEmpty()) {
    const n = 1 + R.int(2)
    for (let i = 0; i < n; i++) decos.push(["isolate", ...sorted(pair()), R.pick(ISO_KINDS)])
    isolated = R.chance(0.75)
    feats.push(isolated ? "isolates" : "isolateMarks")
  }
  let hasWidget = false
  if (R.chance(0.2)) { decos.push(["widget", near(), R.pick([-1, 1])]); feats.push("inlineWidget"); hasWidget = true }
  if (R.chance(0.12)) {
    const fl = focalLine()
    decos.push(R.chance(0.5) ? ["block", lineStart(fl), -1, R.pick([10, 30])] : ["block", lineStart(fl) + lines[fl].length, 1, R.pick([10, 30])])
    feats.push("blockWidget")
  }
  if (R.chance(0.15) && nonEmpty()) { decos.push(["replace", ...sorted(pair()), R.pick([null, "inline", "lineBreak"]), false]); feats.push("replace"); hasWidget = true }
  if (decos.length) {
    const provide = ["decorations"]
    if (isolated) provide.push("bidiIsolatedRanges")
    if (hasWidget && R.chance(0.3)) { provide.push("atomicRanges"); feats.push("atomicDecorations") }
    ext.push(op("ext.decoField", {ranges: decos, provide}))
  }
  let atoms: [number, number][] = []
  if (R.chance(0.2) && nonEmpty()) {
    const n = 1 + R.int(2)
    for (let i = 0; i < n; i++) atoms.push(sorted(pair()))
    ext.push(op("ext.decoField", {ranges: atoms.map(([f, t]) => ["mark", f, t, null]), provide: ["atomicRanges"]}))
    feats.push("atomic")
  }
  const [sa, sh] = R.chance(0.5) ? (() => { const x = near(); return [x, x] })() : pair()

  const steps: any[] = [
    st("log", op("list", {of: []})), st("cDir", op("compartment.make")), st("cWrap", op("compartment.make")),
    st("v", op("view.mount", {doc, extensions: ext, selection: {anchor: sa, head: sh}})), adv(100),
    st("init", rec({layout: layout(), direction: op("view.textDirection", {view: V})})),
  ]

  const start = () => {
    const d = R.next()
    if (d < 0.6) {
      const c: any = {head: near(), assoc: R.pick([-1, 0, 1])}
      if (R.chance(0.15)) c.bidiLevel = R.int(2)
      if (R.chance(0.1)) c.goalColumn = R.pick([0, 30])
      return op("cursor", c)
    }
    if (d < 0.85) { const [a, h] = pair(); return op("range", {anchor: a, head: h}) }
    const [f, t] = sorted(pair()); return op("range.undirectional", {from: f, to: t})
  }
  const outActions: any[] = []
  const kinds: string[] = []
  const nActs = 2 + R.int(5)
  const KINDS = ["char", "char", "group", "boundary", "vertical", "vertical", "walk", "coords", "point", "point", "spans",
    "order", "change", "change", "reconfigure", "resize", "measure", "scroll", "skip"]
  for (let i = 0; i < nActs; i++) {
    const kind = R.pick(KINDS)
    kinds.push(kind)
    const r = (x: string) => x + i
    const inner: any[] = []
    let fields: any = {kind: label(kind)}
    const forward = R.chance(0.5)
    if (kind == "char") {
      const by = R.chance(0.2) ? op("fn.by", {log: $("log"), steps: 1 + R.int(3)}) : null
      fields.range = rp(op("view.moveByChar", {view: V, start: start(), forward, ...(by ? {by} : {})}))
    } else if (kind == "group") {
      fields.range = rp(op("view.moveByGroup", {view: V, start: start(), forward}))
    } else if (kind == "boundary") {
      const w = R.int(3)
      fields.range = rp(op("view.moveToLineBoundary", {view: V, start: start(), forward, ...(w ? {includeWrap: w == 1} : {})}))
    } else if (kind == "vertical") {
      const d = R.int(4)
      const distance = d == 0 ? undefined : d == 1 ? op("consumer.pageHeight", {view: V}) : d == 2 ? 5 : 40
      fields.range = rp(op("view.moveVertically", {view: V, start: start(), forward, ...(distance !== undefined ? {distance} : {})}))
    } else if (kind == "walk") {
      fields.walk = op("view.walk", {view: V, method: R.pick(["moveByChar", "moveByGroup", "moveVertically"]), start: start(), forward, max: 16})
    } else if (kind == "coords") {
      const pos = near(), side = R.pick([-1, 1])
      fields = {...fields, rect: op("view.coordsAtPos", {view: V, pos, side}), char: op("view.coordsForChar", {view: V, pos}),
        dir: op("view.textDirectionAt", {view: V, pos})}
    } else if (kind == "point") {
      const pos = near(), side = R.pick([-1, 1]), dx = R.pick([-400, -30, -3, 0, 2, 5, 40, 400]), dy = R.pick([-20, -4, 0, 3, 12])
      inner.push(st(r("c"), op("view.coordsAtPos", {view: V, pos, side})))
      inner.push(st(r("x"), add(get($(r("c")), "left"), dx)), st(r("y"), add(half(get($(r("c")), "top"), get($(r("c")), "bottom")), dy)))
      const pr = R.int(3)
      fields = {...fields, at: $(r("c")),
        side: op("view.posAndSideAtCoords", {view: V, x: $(r("x")), y: $(r("y")), ...(pr ? {precise: pr == 1 ? false : true} : {})}),
        precise: op("view.posAtCoords", {view: V, x: $(r("x")), y: $(r("y")), precise: true}),
        imprecise: op("view.posAtCoords", {view: V, x: $(r("x")), y: $(r("y")), precise: false})}
    } else if (kind == "spans") {
      const n = focalLine() + 1
      fields = {...fields, spans: op("spans", {of: op("view.bidiSpans", {view: V, line: n})}),
        start: rp(op("view.visualLineSide", {view: V, line: n, end: false})), end: rp(op("view.visualLineSide", {view: V, line: n, end: true})),
        direction: op("view.textDirection", {view: V})}
    } else if (kind == "order") {
      const fl = focalLine(), text = lines[fl], ls = lineStart(fl)
      const offs = bounds.filter((b, k) => lineOf[k] == fl).map(b => b - ls)
      const iso: any[] = []
      if (offs.length > 1 && R.chance(0.5)) {
        let a = R.pick(offs), b = R.pick(offs)
        if (a == b) b = offs[offs.indexOf(a) + 1 < offs.length ? offs.indexOf(a) + 1 : offs.indexOf(a) - 1]
        iso.push([Math.min(a, b), Math.max(a, b), R.pick(["ltr", "rtl"])])
      }
      const dir = R.pick(["ltr", "rtl"])
      inner.push(st(r("o"), op("bidi.order", {text, dir, ...(iso.length ? {isolates: iso} : {})})))
      inner.push(st(r("l"), op("doc.line", {lines: [text], number: 1})))
      fields = {...fields, spans: op("spans", {of: $(r("o"))}),
        walk: op("bidi.walk", {line: $(r("l")), order: $(r("o")), dir, start: op("cursor", {head: R.pick(offs), assoc: R.pick([-1, 1])}), forward, max: 12})}
    } else if (kind == "change") {
      const d = R.int(3)
      let from: number, to: number, insert = ""
      if (d == 0 || !nonEmpty()) { from = to = near() } else [from, to] = sorted(pair())
      if (d != 1 || !nonEmpty()) {
        if (R.chance(0.25)) insert = written
        else { const n = 1 + R.int(3); for (let j = 0; j < n; j++) insert += R.pick(alphabet) }
      }
      inner.push(op("view.dispatch", {view: V, spec: {changes: {from, to, insert}}}))
      if (R.chance(0.8)) inner.push(adv(20))
      const ins = insert.split(written).join("\n")
      flat = flat.slice(0, from) + ins + flat.slice(to)
      if (focal >= to) focal += ins.length - (to - from); else if (focal > from) focal = from
      reindex()
      fields.layout = layout()
    } else if (kind == "reconfigure") {
      rtl = !rtl
      inner.push(op("view.dispatch", {view: V, spec: rec({effects: op("effect.reconfigure", {comp: $("cDir"), ext: rtl ? RTL : op("list", {of: []})})})}))
      if (R.chance(0.8)) inner.push(adv(20))
      fields = {...fields, direction: op("view.textDirection", {view: V}), layout: layout()}
    } else if (kind == "resize") {
      width = R.pick(WIDTHS.filter(w => w != width)); wrap = R.chance(0.5)
      inner.push(op("view.dispatch", {view: V, spec: rec({effects: op("effect.reconfigure", {comp: $("cWrap"), ext: wrapExt(wrap, width)})})}))
      if (R.chance(0.8)) inner.push(adv(20))
      fields.layout = layout()
    } else if (kind == "measure") {
      inner.push(op("view.requestMeasure", {view: V, log: $("log")}), adv(20))
      fields.layout = layout()
    } else if (kind == "scroll") {
      inner.push(op("view.scrollTo", {view: V, top: R.pick([0, 20, 200])}), op("view.requestMeasure", {view: V, log: $("log")}), adv(20))
      fields.layout = layout()
    } else {
      const sets = [atoms.length ? atoms : nonEmpty() ? [sorted(pair())] : []]
      const n = 1 + R.int(3), rs: any[] = []
      for (let j = 0; j < n; j++) rs.push(start())
      fields = {...fields, selection: op("selection.props", {of: op("cursor.skipAtomsForSelection", {sets, selection: op("selection", {ranges: rs, main: R.int(n)})})}),
        pos: op("cursor.skipAtomicRanges", {sets, pos: near(), bias: R.pick([-1, 0, 1])})}
    }
    inner.push(st(r("r"), rec(fields)))
    steps.push(st(r("a"), op("try", {steps: inner, mode: "okValueOrError", result: r("r")})))
    outActions.push($(r("a")))
  }
  steps.push(st("final", rec({layout: layout(), direction: op("view.textDirection", {view: V})})))
  const input: any = {steps, out: {init: $("init"), actions: outActions, log: $("log"), final: $("final")},
    case: "combo", variant, seed: SEED + index, note: [...feats, "actions:", ...kinds].join(" ")}
  if (platform != "linux") input.platform = platform
  return {input, platform}
}

async function main() {
  const t0 = Date.now()
  const b = await openBrowser({crate: "ferrum-view", chunk: "motion"})
  const engines: Record<string, any> = {}
  for (const p of ["linux", "safari", "gecko"]) engines[p] = await b.stamp(p as any)
  const write = fixtureWriter(FIXTURES, !!process.env.COMBO_OUT)
  const outs: Promise<[string, any]>[] = []
  for (let i = 0; i < COUNT; i++) {
    const {input, platform} = program(i)
    input.engine = engines[platform]
    const id = "F" + String(FIRST_ID + i).padStart(4, "0")
    const out = b.run(input, 60000)
    write(null as any, [], input, out, id)
    outs.push(out.then(o => [id, o] as [string, any], e => [id, {failed: String(e)}] as [string, any]))
  }
  const all = await Promise.all(outs)
  await b.close()
  let actionErrors = 0, actions = 0
  const ended: string[] = [], withErrors: string[] = []
  for (const [id, o] of all) {
    if (!o || !o.ok) { ended.push(id); continue }
    let has = false
    for (const a of o.ok.actions) { actions++; if (a && a.error) { actionErrors++; has = true } }
    if (has) withErrors.push(id)
  }
  console.log(`gen-combo: ${actions} actions, ${actionErrors} recorded as an error, in ${withErrors.length} programs: ${withErrors.join(" ")}`)
  console.log(`gen-combo: ${ended.length} programs ended by an error or a timeout: ${ended.join(" ")}`)
  console.log(`gen-combo: ${((Date.now() - t0) / 1000).toFixed(1)} s`)
  if (all.length != COUNT) throw new Error(`gen-combo: ${all.length} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
