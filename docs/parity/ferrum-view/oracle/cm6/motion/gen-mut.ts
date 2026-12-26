// S4 survivor generator of chunk `motion` (ferrum-view) (docs/parity/ferrum-view/cards/spec-auditor.md "motion part 1,
// survivors: bidi.ts and editorview.ts"; part 2, cursor.ts, appends to this file): the fixtures that kill T8's mutants
// of docs/parity/ferrum-view/raw/motion-mutants.jsonl which no earlier fixture told apart. It appends to
// docs/parity/ferrum-view/fixtures/motion.jsonl after gen-fix.ts's F0289 (fixtureWriter(path, false), ids from F0290);
// oracle/cm6/order.json runs it after gen-1.ts, gen-2.ts, gen-s4.ts, gen-s4-2.ts and gen-fix.ts. Run from the
// repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/motion/gen-mut.ts
// Each fixture is a program of interp.ts (its header documents every op; part 2 added deco.replaceSpec and
// deco.markSpec), run in the page of
// tools/cm6/browser.ts (linux), each program in a fresh document and realm, so that the module array `types` of
// bidi.ts starts empty and holds only what the program's own earlier steps left in it. Case names start with "mut.".
//
// The cases (the mutant rows of raw/motion-mutants.jsonl each kills, and the site):
// - mut.w4.threeSeparators (83, bidi.ts:170): three CS in a row between R letters: the middle one sees CS before and
//   after it, equal types that are not numbers, and becomes NI.
// - mut.n1.runOverTwoIsolates (176, bidi.ts:267): an N1 run that crosses two isolates, the first holding an ET right
//   before an inner isolate whose first offset holds a European number left by an earlier analysis: when the backward
//   write jumps over the first isolate, the inner isolate's first offset keeps the stale EN and W5 turns the ET into
//   EN; when the two isolates touch, the write runs into the first isolate (bidi.ts:267-268) and the ET stays neutral.
// - mut.emit.numberRunAtIsolate (247, bidi.ts:351): in a section scanned from its end, a run of Arabic numbers that
//   reaches an isolate ends there.
// - mut.emit.lookaheadAtSectionStart (252, bidi.ts:355): in a section scanned from its end, a run of the other kind
//   that meets an isolate reaching back to the section start ends before it.
// - mut.mv.emptyLineAnyOrder (295, 296, bidi.ts:429): moveVisually on an empty line returns null for an empty order
//   and for the order of another line, without reading the order.
// - mut.mv.outsideStartsEmptyOrder (302, 303, bidi.ts:432; 309, 310, bidi.ts:435): moving backward from the position
//   before a line, or forward from the one after it, returns null for an empty order, without reading the order.
// - mut.direction.drawnBelowViewport (719, editorview.ts:841), mut.direction.drawnAboveViewport (721,
//   editorview.ts:841): with perLineTextDirection on, textDirectionAt at a line styled direction: rtl that holds the
//   selection head below (above) the viewport, and is therefore drawn (viewstate.ts:194-199), still returns the
//   editor's direction.
// - mut.bidiSpans.cacheKeyDirection (732, editorview.ts:862): a cached order is not returned for its line once the
//   line's direction has changed (the line left the viewport through an insertion before it that does not touch it).
//
// Part 2, cursor.ts (docs/parity/ferrum-view/cards/spec-auditor.md "motion part 2, survivors: cursor.ts"), sites in
// mirrors/cm6/view/src/cursor.ts:
// - mut.imprecise.wrapShortBlock (374, :40): with line wrapping on, the imprecise posAtCoords on a line outside the
//   viewport whose measured height is under 1.5 default line heights takes the column from x alone (no row term).
// - mut.imprecise.tallLineNoWrap (375, :40): with line wrapping off, a line outside the viewport measured taller than
//   1.5 default line heights (a font-size: 40px line decoration) gets no row term either.
// - mut.lineBoundary.drawnOutsideViewport (419, :74): moveToLineBoundary from the selection head on a wrapped line
//   drawn below the viewport: posAndSideAtCoords at the editor's edge returns null there (precise, outside the
//   viewport, :212-213) and the motion takes the line block's end or start (:76).
// - mut.vertical.goalOutsideViewport (467, :124): moveVertically from a cursor outside the viewport that carries a
//   goalColumn keeps that goal (no column from the head's offset).
// - mut.atoms.fromOnly (513, :166): skipAtomsForSelection on ranges whose start lies in an atomic range and whose end
//   does not, in both directions.
// - mut.vscan.widgetSides (549, 550, :204): the line-padding check of the vertical scan reads coordsAt(block.from, 1)
//   moving up and coordsAt(block.to, -1) moving down: a 40 px inline-block widget of side -1 at the start of the
//   line (baseline) and one of side 1 at its end (vertical-align: top) make the two sides give other rectangles.
// - mut.pos.blockWidgetOutsideViewport (566, :214): the imprecise posAtCoords on a block widget outside the viewport
//   takes the widget's halves (:219-220): (from, 1) in the upper half, (to, -1) in the lower.
// - mut.pos.sharedBlockStart (577, 578, 579, :224): three documents where a line's text block starts where a block
//   widget or block replace starts: a block widget of side 1 at a line start, after the empty text block before it;
//   a block replace from a line start with a non-inclusive start; the same after an empty line. lineAt(from, 2) is
//   null or of another length than the block, and the scan takes lineAt(from, -2).
// - mut.scan.isolateCalls (580, :236; 625, :322): the number of calls of a bidiIsolatedRanges function posAtCoords
//   makes once the bidiSpans cache entries are no longer fresh (mirrors/cm6/view/src/editorview.ts:863, :1272-1277):
//   the scan keeps the line it read (:236) and sets a narrowing side only for a rectangle beside x (:322); on content
//   that crosses lines through an inline replace each extra baseDirAt on the other line reads bidiSpans again.
// - mut.scan.crossLineBack (584, :236): content crossing a line through an inline replace: after a position of the
//   later line was read, a position of the earlier line reads that line again (the mutant keeps the later line and
//   BidiSpan.find throws a RangeError).
// - mut.scan.crossLineRtl (590, :257): a left-to-right line continued into a right-to-left line through inline
//   replaces: bidiIn reads the spans of the line holding `from`, a single base-level span that ends before `to`.
// - mut.scan.zeroWidth (604, 605, :307): zero-advance characters (U+00AD and U+0301 alone on a line, U+0301 after a
//   letter, U+200B at a wrap point inside a mark): empty rectangles among others are skipped.
// - mut.scan.leadingNearest (609, :309; 615, 617, :312): a wrapped Hebrew line with line-height 3: points in the top and
//   bottom leading and in the gap between rows lie above or below every rectangle; the nearest one is kept.
// - mut.scan.exactHitRescan (655, 658, :339): x at the boundary of a 300% letter, a rectangle hit at distance 0: no
//   rescan towards a rectangle above or below.
// - mut.scan.staircase (657, :339): a 300% letter, a normal one, then letters lowered 6 px: the rescan runs once
//   (recursed is true in the rescan).
// - mut.scan.singleMarkChild (678, :371; 683, 684, :374): the staircase lines with a mark over each whole line: the
//   line's single child is the mark, scanned through the short-circuit.
// - mut.scanTile.emptyLineReplace (675, 676, :370): empty lines holding a zero-length inclusive replace widget: the
//   tile at the line has length 0 and gives (offset, 1).
// - mut.scan.singleTextOverlap (680, 681, :373): a wrapped line of a single text child with line-height 0.6, whose
//   rows overlap vertically.
// - mut.scan.markEndAtSpanBoundary (587, :257): a mark ending where the line's second bidi span starts, holding a
//   zero-length replace widget at its end: bidiIn is true for the mark's content (the line has more than one span),
//   and the widget piece takes its direction from dirAt(its start, 1), the right-to-left span after it.
//
// Count: 28 fixtures, F0290 to F0317: part 1's 9 (F0290 to F0298), part 2's 19 (F0299 to F0317); no seeded case: every
// case is fixed, built for the mutant it kills.
// Seed: none drawn (rng is not used).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: the empty line, the empty order (moveVisually), the fresh `types` array (the control of
//     mut.n1.runOverTwoIsolates); empty lines holding a zero-length replace widget, an empty text block before a
//     block widget;
//   single element, many: one to three isolates, three separators in a row, 600-line documents; a line of one
//     zero-advance character, a line whose single child is a text or a mark;
//   equal and duplicate elements, the same object reused: two CS in a row and three; bidiSpans arrays compared with
//     `same` before and after the update; the same isolate function called again (mut.scan.isolateCalls);
//   adjacent, overlapping, nested: two isolates apart and touching, an isolate nested at the start of another;
//     overlapping wrapped rows (line-height 0.6), a mark nested in a whole-line mark, a block widget sharing a line
//     start;
//   boundaries: the section start (an isolate at offset 0), the line start and end with assoc pointing out, the
//     viewport's edges (a drawn line above and below it, lines and a block widget outside it), x exactly at a
//     rectangle's edge, y in the leading;
//   consumer and extreme values: perLineTextDirection, which @codemirror/language's bidiIsolates turns on
//     (mirrors/cm6/language/src/isolate.ts:51); goalColumn 100 past the line end, distances 1 to 60;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: Latin, Hebrew, Arabic digits, an astral letter (U+1D400)
//     before or after the bidi text in each analysis case, U+00AD, U+0301, U+200B; line breaks do not reach a
//     line's analysis;
//   100 times the typical size: the 600-line documents.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/motion.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 290
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "motion") ITEM[r.id] = r.item_id }

const BSP = (...ns: number[]) => ns.map(n => `view.BidiSpan.B${n}`)
const ev = (m: string, ns: number[]) => ns.map(n => `view.EditorView.${m}.B${n}`)
const MB = (...ns: number[]) => ev("moveByChar", ns)
const TDA = (...ns: number[]) => ev("textDirectionAt", ns)
const BS = (...ns: number[]) => ev("bidiSpans", ns)
const PL = ["view.EditorView^perLineTextDirection.B1"]

// --- program builders (as gen-s4-2.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
// a map is not an op that takes `as`: it is bound through let
const st = (as: string, e: any) => e.op == "map" ? {op: "let", value: e, as} : {...e, as}
const adv = (ms: number) => op("clock.advance", {ms})
const list = (...of: any[]) => op("list", {of})
const rec = (of: Record<string, any>) => op("record", {of})
const get = (e: any, ...keys: (string | number)[]) => keys.reduce((x, k) => op("item", {of: x, index: k}), e)
const theme = (spec: any) => op("ext.theme", {spec})
const FIXED = theme({"&": {height: "200px"}})
const PERLINE = op("ext.perLine", {value: true})
const decos = (...of: any[]) => op("ext.decorations", {of})
const lineStyle = (at: number, style: string) => op("deco.line", {at, style})
const V = (view = "v") => $(view)
const tda = (pos: any, view = "v") => op("view.textDirectionAt", {view: V(view), pos})
const cfc = (pos: any, view = "v") => op("view.coordsForChar", {view: V(view), pos})
const layout = (as = "L", view = "v") => st(as, op("view.layout", {view: $(view)}))
const numbered = (count: number, fill = "x", mod = 40) => op("join", {sep: "\n", of: op("map", {over: op("ints", {from: 0, below: count}), as: "i",
  do: op("concat", {of: ["line ", $("i"), " ", op("repeat", {text: fill, count: op("mod", {a: $("i"), b: mod})})]})})})
// the spans of computeOrder(text, dir, isolates) as data
const order = (text: string, dir: string, isolates?: any[]) => op("spans", {of: op("bidi.order", {text, dir, ...(isolates ? {isolates} : {})})})
const cap = (e: any) => op("capture", {do: e})
const line = (text: string) => op("doc.line", {lines: [text], number: 1})
const mv = (text: string, ord: any, dir: string, head: number, assoc: number, forward: boolean) =>
  list(cap(op("bidi.moveVisually", {line: line(text), order: ord, dir, start: op("cursor", {head, assoc}), forward})), op("bidi.movedOver"))

// --- part 2's builders
const NARROW = theme({"&": {width: "10em"}})
const WRAP = op("ext.lineWrapping")
const add = (...of: any[]) => op("add", {of})
const half = (a: any, b: any) => op("div", {a: add(a, b), b: 2})
const map = (over: any, as: string, d: any) => op("map", {over, as, do: d})
const ints = (from: number, to: number, step = 1) => op("ints", {from, to, step})
// the start of line k (1-based) of numbered(count, fill, mod), in UTF-16 units
const numberedFrom = (k: number, fill = "x", mod = 40) => { let p = 0; for (let i = 0; i < k - 1; i++) p += `line ${i} `.length + (i % mod) * fill.length + 1; return p }
const mnt = (doc: any, extensions: any[], as = "v", selection?: any) => [st(as, op("view.mount", {doc, extensions, ...(selection ? {selection} : {})})), adv(100)]
const oracle = (as = "O", view = "v") => st(as, op("view.oracle", {view: $(view)}))
const cLeft = (L = "L") => get($(L), "content", "left")
const cRight = (L = "L") => get($(L), "content", "right")
const dTop = (L = "L") => get($(L), "documentTop")
const psc = (x: any, y: any, precise?: boolean, view = "v") => op("view.posAndSideAtCoords", {view: V(view), x, y, ...(precise !== undefined ? {precise} : {})})
const crd = (pos: any, side: number, view = "v") => op("view.coordsAtPos", {view: V(view), pos, side})
const rp = (e: any) => op("range.props", {of: e})
const cur = (head: any, assoc = 0, goalColumn?: number) => op("cursor", {head, assoc, ...(goalColumn !== undefined ? {goalColumn} : {})})
const vmv = (start: any, forward: boolean, distance?: any, view = "v") =>
  rp(op("view.moveVertically", {view: V(view), start, forward, ...(distance !== undefined ? {distance} : {})}))
const mlb = (start: any, forward: boolean, view = "v") => rp(op("view.moveToLineBoundary", {view: V(view), start, forward}))
const capt = (e: any) => op("capture", {do: e})
const blockAt = (pos: any, view = "v") => op("view.lineBlockAt", {view: V(view), pos})
const scrollMeasure = (top: any, view = "v") => [op("view.scrollTo", {view: V(view), top}), op("view.requestMeasure", {view: V(view), log: list()}), adv(100)]
const mark = (from: number, to: number, style: string) => op("deco.mark", {from, to, style})
const PB = (...ns: number[]) => ev("posAtCoords", ns)
const VB = (...ns: number[]) => ev("moveVertically", ns)
const LB = (...ns: number[]) => ev("moveToLineBoundary", ns)
const AR = (...ns: number[]) => ns.map(n => `view.EditorView^atomicRanges.B${n}`)
// a sweep of points over a line: x from `x0` px left of the content to `x1`, step `dx`, at the y values given
const sweep = (ys: any[], x0: number, x1: number, step: number, view = "v", precise?: boolean) =>
  map(ints(x0, x1, step), "dx", rec({dx: $("dx"), at: list(...ys.map(y => capt(psc(add(cLeft(), $("dx")), y, precise, view))))}))

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "motion"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let n = FIRST_ID
  const check = (behaviors: string[]) => { for (const x of behaviors) if (!ITEM[x]) throw new Error("gen: unknown behavior " + x) }
  const nextId = () => "F" + String(n++).padStart(4, "0")
  const plain = (t: any): boolean => Array.isArray(t) ? t.every(plain) : t && typeof t == "object" ? !("op" in t) && Object.values(t).every(plain) : true
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    check(behaviors)
    if (!plain(out)) throw new Error("gen: an op in the out template of " + name)
    const input = {steps, out, case: name, ...extra, engine}
    write(ITEM[behaviors[0]], behaviors, input, b.run(encode(input)), nextId())
  }

  // ---- W4: a CS between two CS (bidi.ts:169-171)
  F(BSP(20), "mut.w4.threeSeparators", [
    st("a", order("א,,,א", "ltr")), st("b", order("א,,,א", "rtl")), st("c", order("א,,א", "ltr")),
    st("d", order("\u{1D400} א,,,א", "ltr")), st("e", order("א,,,א \u{1D400}", "rtl"))],
    {threeLtr: $("a"), threeRtl: $("b"), twoLtr: $("c"), threeAfterAstralLtr: $("d"), threeBeforeAstralRtl: $("e")},
    {variant: "Hebrew, astral"})

  // ---- N1: the backward write over a run that crosses isolates (bidi.ts:266-268), seen through W5's read at an inner
  // isolate's start (bidi.ts:175, view.BidiSpan.B22)
  {
    const apart: any[] = [[2, 4, "rtl", [[3, 4, "ltr"]]], [5, 6, "ltr"]]
    const touching: any[] = [[2, 4, "rtl", [[3, 4, "ltr"]]], [4, 5, "ltr"]]
    const apartAstral: any[] = [[3, 6, "rtl", [[4, 6, "ltr"]]], [7, 8, "ltr"]]
    const touchingAstral: any[] = [[3, 6, "rtl", [[4, 6, "ltr"]]], [6, 7, "ltr"]]
    F(BSP(30, 22), "mut.n1.runOverTwoIsolates", [
      st("fresh", order("x $c d y", "ltr", apart)),
      st("s1", order("ששש12345", "ltr")), st("apart", order("x $c d y", "ltr", apart)),
      st("s2", order("ששש12345", "ltr")), st("touching", order("x $cd y", "ltr", touching)),
      st("s3", order("שששש123456", "ltr")), st("apartAstral", order("\u{1D400} $\u{1D401} d y", "ltr", apartAstral)),
      st("s4", order("שששש123456", "ltr")), st("touchingAstral", order("\u{1D400} $\u{1D401}d y", "ltr", touchingAstral))],
      {apartFresh: $("fresh"), staleLine: $("s1"), apartAfterStale: $("apart"), touchingAfterStale: $("touching"),
        staleLineAstral: $("s3"), apartAstralAfterStale: $("apartAstral"), touchingAstralAfterStale: $("touchingAstral")},
      {variant: "Hebrew, astral", note: "the stale line leaves EN in `types` from offset 3 (4 in the astral cases); the isolate at 2-4 (3-6) is right-to-left and starts with '$' (ET) right before its inner left-to-right isolate; the N1 run starts at the space at offset 1 (2) and ends at 'y', between L letters"})
  }

  // ---- emitSpans, a section scanned from its end: a number run meets an isolate (bidi.ts:350-352)
  F(BSP(34), "mut.emit.numberRunAtIsolate", [
    st("ltr", order("שxש٣ש", "ltr", [[1, 3, "ltr"]])), st("rtl", order("שxש٣ש", "rtl", [[1, 3, "ltr"]])),
    st("astral", order("שxש٣ש\u{1D400}", "ltr", [[1, 3, "ltr"]]))],
    {ltr: $("ltr"), rtl: $("rtl"), astralAfterLtr: $("astral")},
    {variant: "Hebrew, Arabic digit, astral", note: "a left-to-right isolate over 1-3 holding 'x' and a Hebrew letter, then the Arabic-Indic digit three"})

  // ---- emitSpans, a section scanned from its end: the look-ahead past an isolate reaches the section start
  // (bidi.ts:354-356)
  F(BSP(35), "mut.emit.lookaheadAtSectionStart", [
    st("atLineStart", order("בשa", "rtl", [[0, 2, "ltr", [[0, 1, "rtl"]]]])),
    st("afterR", order("שבשb", "rtl", [[1, 3, "ltr", [[1, 2, "rtl"]]]])),
    st("afterL", order("aבשb", "rtl", [[1, 3, "ltr", [[1, 2, "rtl"]]]])),
    st("astral", order("בש\u{1D400}", "rtl", [[0, 2, "ltr", [[0, 1, "rtl"]]]]))],
    {atLineStart: $("atLineStart"), afterR: $("afterR"), afterL: $("afterL"), astralAfter: $("astral")},
    {variant: "Hebrew, astral", note: "a right-to-left line; a left-to-right isolate whose first offset starts a nested right-to-left isolate of one letter, followed by a Hebrew letter inside the outer isolate"})

  // ---- moveVisually: the early returns do not read the order (bidi.ts:429, :432, :435)
  const EMPTY = list()
  F(MB(1, 7), "mut.mv.emptyLineAnyOrder", [
    st("r", list(mv("", EMPTY, "ltr", 0, -1, true), mv("", EMPTY, "ltr", 0, 1, false), mv("", EMPTY, "ltr", 0, 0, true),
      mv("", EMPTY, "rtl", 0, 0, false), mv("", op("bidi.order", {text: "abc", dir: "ltr"}), "ltr", 0, 0, true),
      mv("", op("bidi.order", {text: "a\u{1D400}", dir: "ltr"}), "ltr", 0, -1, true)))],
    {results: $("r")},
    {variant: "empty line, astral", note: "the line is empty (every position is 0), the order of 'a\u{1D400}' is another line's; each entry: [the capture of moveVisually, movedOver after it]; orders: empty, then the analysis of another line's text"})
  F(MB(2, 3, 7), "mut.mv.outsideStartsEmptyOrder", [
    st("r", list(mv("abc", EMPTY, "ltr", 0, -1, false), mv("abc", EMPTY, "ltr", 3, 1, true),
      mv("אב", EMPTY, "rtl", 0, -1, false), mv("אב", EMPTY, "rtl", 2, 1, true),
      mv("a\u{1D400}", EMPTY, "ltr", 0, -1, false), mv("a\u{1D400}", EMPTY, "ltr", 3, 1, true)))],
    {results: $("r")},
    {variant: "ASCII, Hebrew, astral", note: "each entry: [the capture of moveVisually, movedOver after it]; the order is empty"})

  // ---- textDirectionAt outside the viewport at a drawn line (editorview.ts:841)
  F(TDA(1).concat(PL), "mut.direction.drawnBelowViewport", [
    st("v", op("view.mount", {doc: numbered(600), extensions: [FIXED, PERLINE, decos(lineStyle(13290, "direction: rtl"))],
      selection: {anchor: 13300}})), adv(100), layout(),
    st("l", op("line.props", {of: op("view.lineAt", {view: V(), pos: 13300})})),
    st("r", rec({atSelectionLine: tda(13300), atSelectionLineStart: tda(get($("l"), "from")), charDrawn: cfc(13300),
      editor: op("view.textDirection", {view: V()})})), st("vp", get($("L"), "viewport"))],
    {viewport: $("vp"), selectionLine: $("l"), results: $("r")},
    {note: "600 lines in a 200 px editor; line 462 (13290-13320) is styled direction: rtl and holds the selection head (13300), so it is drawn outside the viewport; charDrawn is coordsForChar(13300), null for a character not drawn"})
  F(TDA(1).concat(PL), "mut.direction.drawnAboveViewport", [
    st("v", op("view.mount", {doc: numbered(600, "\u{1D400}"), extensions: [FIXED, PERLINE, decos(lineStyle(0, "direction: rtl"))]})), adv(100),
    op("view.scrollTo", {view: V(), top: 5000}), op("view.requestMeasure", {view: V(), log: list()}), adv(100), layout(),
    st("r", rec({atLine1: tda(0), atLine1Mid: tda(3), charDrawn: cfc(0), editor: op("view.textDirection", {view: V()})})),
    st("vp", get($("L"), "viewport"))],
    {viewport: $("vp"), results: $("r")},
    {variant: "astral", note: "600 lines (astral fill) in a 200 px editor scrolled to 5000 px; line 1 is styled direction: rtl and holds the selection (0), so it is drawn above the viewport; charDrawn is coordsForChar(0)"})

  // ---- bidiSpans: the cache key holds the direction (editorview.ts:862)
  {
    const doc = op("concat", {of: ["x\nabc אבג\n", numbered(300)]})
    const spansAt = (as: string) => st(as, op("view.bidiSpansOf", {view: V(), line: op("view.lineAt", {view: V(), pos: $("p")})}))
    F(BS(3).concat(TDA(1, 2), PL), "mut.bidiSpans.cacheKeyDirection", [
      ...[st("v", op("view.mount", {doc, extensions: [FIXED, PERLINE, decos(lineStyle(2, "direction: rtl"))]})), adv(100)],
      st("p", op("let", {value: 2})), st("d1", tda($("p"))), spansAt("a"),
      op("view.dispatch", {view: V(), spec: rec({changes: rec({from: 1, insert: op("repeat", {text: "\n", count: 300})})})}),
      st("p", op("add", {of: [2, 300]})), st("d2", tda($("p"))), spansAt("b"), layout(),
      st("r", rec({dirBefore: $("d1"), spansBefore: op("spans", {of: $("a")}), dirAfter: $("d2"), spansAfter: op("spans", {of: $("b")}),
        same: op("same", {a: $("a"), b: $("b")}), viewportAfter: get($("L"), "viewport")}))],
    {results: $("r")},
    {variant: "Hebrew", note: "line 2 'abc אבג' is styled direction: rtl (a static decoration at 2) with perLineTextDirection on; 300 line breaks are inserted at 1, before line 2 without touching it, which moves it (now at 302) below the viewport, where its direction is the editor's"})
  }

  // ==== part 2, cursor.ts
  // C1 374 L
  {
    const l300 = numberedFrom(300)
    F(PB(12, 10), "mut.imprecise.wrapShortBlock", [
      ...mnt(numbered(600), [FIXED, WRAP]),
      st("b0", blockAt(l300)), ...scrollMeasure(get($("b0"), "top")), st("b1", blockAt(l300)),
      ...scrollMeasure(0), layout(), oracle(), st("blk", blockAt(l300)),
      st("top", add(get($("L"), "content", "top"), get($("O"), "paddingTop"), get($("blk"), "top"))),
      st("r", map(op("list", {of: [1, 6, 12, 17, 20, 22]}), "dy", rec({dy: $("dy"),
        at0: psc(cLeft(), add($("top"), $("dy")), false), at2: psc(add(cLeft(), 0.25), add($("top"), $("dy")), false)})))],
      {measured: $("b1"), layout: $("L"), oracle: $("O"), block: $("blk"), results: $("r")})
  }
  // C2 375 R
  {
    const l300 = numberedFrom(300)
    F(PB(12, 10), "mut.imprecise.tallLineNoWrap", [
      ...mnt(numbered(600), [FIXED, decos(lineStyle(l300, "font-size: 40px"))]),
      st("b0", blockAt(l300)), ...scrollMeasure(get($("b0"), "top")), st("b1", blockAt(l300)),
      ...scrollMeasure(0), layout(), oracle(), st("blk", blockAt(l300)),
      st("top", add(get($("L"), "content", "top"), get($("O"), "paddingTop"), get($("blk"), "top"))),
      st("r", map(op("list", {of: [5, 15, 25, 35, 45]}), "dy", rec({dy: $("dy"),
        at0: psc(cLeft(), add($("top"), $("dy")), false), at2: psc(add(cLeft(), 0.25), add($("top"), $("dy")), false)})))],
      {measured: $("b1"), layout: $("L"), oracle: $("O"), block: $("blk"), results: $("r")})
  }
  // C3 419 T
  F(LB(6, 7, 4), "mut.lineBoundary.drawnOutsideViewport", [
    ...mnt(numbered(600), [FIXED, WRAP], "v", {anchor: 13300}), layout(), st("vp", get($("L"), "viewport")),
    st("c", crd(13300, 1)),
    st("r", rec({fwd: mlb(cur(13300), true), back: mlb(cur(13300), false), fwdNeg: mlb(cur(13300, -1), true),
      hit: psc(add(cRight(), -1), half(get($("c"), "top"), get($("c"), "bottom")), true)}))],
    {viewport: $("vp"), coords: $("c"), results: $("r")})
  // C4 467 T
  {
    const l500 = numberedFrom(500)
    F(VB(5, 3, 9), "mut.vertical.goalOutsideViewport", [
      ...mnt(numbered(600), [FIXED]), layout(), st("vp", get($("L"), "viewport")),
      st("r", rec({down3: vmv(cur(l500 + 5, 0, 3), true), up3: vmv(cur(l500 + 5, 0, 3), false),
        down100: vmv(cur(l500 + 5, 0, 100), true), noGoal: vmv(cur(l500 + 5), true)}))],
      {viewport: $("vp"), results: $("r")})
  }
  // C5 513 R
  F(AR(8, 9), "mut.atoms.fromOnly", [
    st("r", list(...[[3, 8], [8, 3], [3, 5], [1, 4]].map(([a, h]) =>
      op("selection.props", {of: op("cursor.skipAtomsForSelection", {sets: [[[2, 5]]], selection: op("selection", {ranges: [op("range", {anchor: a, head: h})]})})}))))],
    {results: $("r")})
  // C6 549/550
  {
    const tall = (va: string) => theme({".widget": {display: "inline-block", height: "40px", verticalAlign: va}})
    F(PB(7, 6, 8), "mut.vscan.widgetSides", [
      ...mnt("abc\ndef\nghi", [tall("baseline"), decos(op("deco.inlineWidget", {at: 4, side: -1}))], "u"), layout("Lu", "u"),
      st("up", map(ints(1, 60, 1), "d", rec({d: $("d"), r: vmv(cur(9), false, $("d"), "u")}))),
      ...mnt("abc\ndef\nghi", [tall("top"), decos(op("deco.inlineWidget", {at: 7, side: 1}))], "w"), layout("Lw", "w"),
      st("down", map(ints(1, 60, 1), "d", rec({d: $("d"), r: vmv(cur(1), true, $("d"), "w")}))),
      st("cu", rec({m: crd(4, -1, "u"), p: crd(4, 1, "u")})), st("cw", rec({m: crd(7, -1, "w"), p: crd(7, 1, "w")}))],
      {up: $("up"), down: $("down"), coordsU: $("cu"), coordsW: $("cw")})
  }
  // C7 566 T
  {
    const l6 = numberedFrom(6)
    F(PB(14, 10), "mut.pos.blockWidgetOutsideViewport", [
      ...mnt(numbered(600), [FIXED, decos(op("deco.blockWidget", {at: l6, side: -1, height: 30}))]),
      ...scrollMeasure(5000), layout(), st("vp", get($("L"), "viewport")), st("blk", blockAt(l6)), st("w", get($("blk"), "type", 0)),
      st("r", map(op("list", {of: [3, 10, 14, 16, 20, 27]}), "dy", rec({dy: $("dy"),
        imprecise: psc(add(cLeft(), 20), add(dTop(), get($("w"), "top"), $("dy")), false),
        precise: psc(add(cLeft(), 20), add(dTop(), get($("w"), "top"), $("dy")), true)})))],
      {viewport: $("vp"), block: $("blk"), results: $("r")})
  }
  // C8 577/578/579
  {
    const kids = (pos: number, view: string, L: string) => [st("blk" + view, blockAt(pos, view)),
      st("r" + view, map(get($("blk" + view), "type"), "c", rec({from: get($("c"), "from"), to: get($("c"), "to"), type: get($("c"), "type"),
        left: capt(psc(add(cLeft(L), 1), add(dTop(L), get($("c"), "top"), op("div", {a: get($("c"), "height"), b: 2})), undefined, view)),
        right: capt(psc(add(cLeft(L), 200), add(dTop(L), get($("c"), "top"), op("div", {a: get($("c"), "height"), b: 2})), undefined, view))})))]
    F(PB(15, 14, 31, 33), "mut.pos.sharedBlockStart", [
      ...mnt("ab\ncd\u{1D400}", [decos(op("deco.blockWidget", {at: 3, side: 1, height: 30}))], "v1"), layout("L1", "v1"), ...kids(3, "v1", "L1"),
      ...mnt("ab\ncd\nef", [decos(op("deco.replaceSpec", {from: 3, to: 6, block: true, widget: "block", inclusiveStart: false}))], "v7"), layout("L7", "v7"), ...kids(3, "v7", "L7"),
      ...mnt("ab\n\ncd\nef", [decos(op("deco.replaceSpec", {from: 3, to: 5, block: true, widget: "block", inclusiveStart: false}))], "v8"), layout("L8", "v8"), ...kids(3, "v8", "L8")],
      {b1: $("blkv1"), r1: $("rv1"), b7: $("blkv7"), r7: $("rv7"), b8: $("blkv8"), r8: $("rv8")})
  }
  // C9 580 T, 625 T: bidiIsolatedRanges calls
  F(PB(18), "mut.scan.isolateCalls", [
    st("log", list()),
    ...mnt("abc אבג\nxyz\ndef\nghi", [op("ext.isolateMarks", {ranges: [[0, 3, "ltr"]], isolated: true, log: $("log")}),
      decos(op("deco.replace", {from: 13, to: 16, widget: "inline"}), mark(17, 18, "color: red"))]), layout(),
    st("w1", psc(add(cLeft(), 4), add(dTop(), 11))), st("w3", psc(add(cLeft(), 4), add(dTop(), 11, get($("L"), "lineHeight"), get($("L"), "lineHeight")))),
    op("view.dispatch", {view: V(), spec: {selection: {anchor: 1}}}), adv(100), layout(),
    st("c0", op("countOf", {of: $("log"), value: "bidiIsolatedRanges"})),
    st("r", map(ints(-4, 80, 2), "dx", rec({dx: $("dx"),
      l1: psc(add(cLeft(), $("dx")), add(dTop(), 11)), n1: op("countOf", {of: $("log"), value: "bidiIsolatedRanges"}),
      l3: capt(psc(add(cLeft(), $("dx")), add(dTop(), 11, get($("L"), "lineHeight"), get($("L"), "lineHeight")))),
      n3: op("countOf", {of: $("log"), value: "bidiIsolatedRanges"})})))],
    {before: $("c0"), results: $("r")})
  // C10 584 L
  F(PB(18), "mut.scan.crossLineBack", [
    ...mnt("abc\ndef", [decos(op("deco.replace", {from: 2, to: 5, widget: "inline"}), mark(6, 7, "color: red"))]), layout(),
    st("r", sweep([add(dTop(), 11)], -4, 60, 2))], {results: $("r")})
  // C11 590 L
  F(PB(20, 29), "mut.scan.crossLineRtl", [
    ...mnt("abc\nאבגדה", [decos(op("deco.replace", {from: 2, to: 5, widget: "inline"}), op("deco.replace", {from: 6, to: 7, widget: "inline"}))]), layout(),
    st("r", sweep([add(dTop(), 11)], -4, 60, 1))], {results: $("r")})
  // C12 604 F, 605 L
  F(PB(23), "mut.scan.zeroWidth", [
    ...mnt("\u00ad\n\u0301\nab\u0301cd\nx", []), layout(),
    st("r", sweep([add(dTop(), 11), add(dTop(), 11, get($("L"), "lineHeight")), add(dTop(), 11, get($("L"), "lineHeight"), get($("L"), "lineHeight"))], -4, 40, 2)),
    ...mnt("a".repeat(18) + "\u200b" + "b".repeat(30), [NARROW, WRAP, decos(mark(18, 25, "color: red"))], "w"), layout("Lw", "w"),
    st("rw", map(ints(-4, 200, 4), "dx", rec({dx: $("dx"), row1: capt(psc(add(cLeft("Lw"), $("dx")), add(dTop("Lw"), 11), undefined, "w")),
      row2: capt(psc(add(cLeft("Lw"), $("dx")), add(dTop("Lw"), 11, get($("Lw"), "lineHeight")), undefined, "w"))}))),
    st("cw", list(crd(18, 1, "w"), crd(19, -1, "w"), crd(19, 1, "w")))],
    {results: $("r"), wrapped: $("rw"), coordsWrapped: $("cw")})
  // C13 609, 615, 617
  {
    const heb = "אבגדה וזחטי כלמנס עפצקר שתאבג דהוזח טיכלמ"
    F(PB(23, 27), "mut.scan.leadingNearest", [
      ...mnt(heb, [NARROW, WRAP, theme({".cm-line": {lineHeight: "3"}})]), layout(), st("blk", blockAt(0)),
      st("r", map(ints(-4, 170, 6), "dx", rec({dx: $("dx"),
        top: psc(add(cLeft(), $("dx")), add(dTop(), get($("blk"), "top"), 2)),
        bottom: psc(add(cLeft(), $("dx")), add(dTop(), get($("blk"), "top"), get($("blk"), "height"), -2)),
        gap: psc(add(cLeft(), $("dx")), add(dTop(), get($("blk"), "top"), 54))})))],
      {block: $("blk"), results: $("r")}, {variant: "Hebrew"})
  }
  // C14 655, 658
  F(PB(28), "mut.scan.exactHitRescan", [
    ...mnt("Xbc\nXb\u{1D400}", [decos(mark(0, 1, "font-size: 300%"), mark(4, 5, "font-size: 300%"))]), layout(),
    st("q", crd(1, 1)), st("q2", crd(5, 1)),
    st("r", rec({atEdge: map(ints(-6, 4, 1), "dy", psc(get($("q"), "left"), add(get($("q"), "top"), $("dy")))),
      atEdge2: map(ints(-6, 4, 1), "dy", psc(get($("q2"), "left"), add(get($("q2"), "top"), $("dy"))))}))],
    {q: $("q"), q2: $("q2"), results: $("r")}, {variant: "astral"})
  // C15 657
  F(PB(28), "mut.scan.staircase", [
    ...mnt("Xbs\nXb\u{1D400}", [decos(mark(0, 1, "font-size: 300%"), mark(2, 3, "vertical-align: -6px"), mark(4, 5, "font-size: 300%"), mark(6, 8, "vertical-align: -6px"))]), layout(),
    st("q", crd(1, 1)), st("q2", crd(5, 1)),
    st("r", rec({right: map(ints(-8, 8, 1), "dy", psc(add(get($("q"), "left"), 60), add(get($("q"), "top"), $("dy")))),
      right2: map(ints(-8, 8, 1), "dy", psc(add(get($("q2"), "left"), 60), add(get($("q2"), "top"), $("dy"))))}))],
    {q: $("q"), q2: $("q2"), results: $("r")}, {variant: "astral"})
  // C16 678, 683, 684
  F(PB(31, 28), "mut.scan.singleMarkChild", [
    ...mnt("Xbs\nXb\u{1D400}", [decos(mark(0, 3, "color: red"), mark(0, 1, "font-size: 300%"), mark(2, 3, "vertical-align: -6px"),
      mark(4, 8, "color: red"), mark(4, 5, "font-size: 300%"), mark(6, 8, "vertical-align: -6px"))]), layout(),
    st("q", crd(1, 1)), st("q2", crd(5, 1)),
    st("r", rec({right: map(ints(-8, 8, 1), "dy", psc(add(get($("q"), "left"), 60), add(get($("q"), "top"), $("dy")))),
      right2: map(ints(-8, 8, 1), "dy", psc(add(get($("q2"), "left"), 60), add(get($("q2"), "top"), $("dy")))),
      edge: map(ints(-6, 4, 1), "dy", psc(get($("q"), "left"), add(get($("q"), "top"), $("dy"))))}))],
    {q: $("q"), q2: $("q2"), results: $("r")}, {variant: "astral"})
  // C17 675, 676
  F(PB(31, 33), "mut.scanTile.emptyLineReplace", [
    ...mnt("ab\n\ncd\n\n\u{1D400}", [decos(op("deco.replaceSpec", {from: 3, to: 3, widget: "inline", inclusiveStart: true, inclusiveEnd: true}), op("deco.replaceSpec", {from: 7, to: 7, widget: "inline", inclusiveStart: true, inclusiveEnd: true}))]), layout(),
    st("r", map(op("list", {of: [-2, 1, 4, 7, 9, 20, 100]}), "dx", rec({dx: $("dx"),
      line2: psc(add(cLeft(), $("dx")), add(dTop(), 11, get($("L"), "lineHeight"))),
      line4: psc(add(cLeft(), $("dx")), add(dTop(), 11, get($("L"), "lineHeight"), get($("L"), "lineHeight"), get($("L"), "lineHeight")))})))],
    {results: $("r")}, {variant: "astral"})
  // C18 680, 681: a single text child, rows overlapping
  F(PB(31), "mut.scan.singleTextOverlap", [
    ...mnt("aaaa bbbbbbbb cc dddddddddddd e ffffffffff", [NARROW, WRAP, theme({".cm-line": {lineHeight: "0.6"}})]), layout(), st("blk", blockAt(0)),
    st("r", map(ints(-4, 60, 1), "dy", rec({dy: $("dy"), at: list(...[2, 30, 60, 100, 150, 170].map(x =>
      psc(add(cLeft(), x), add(dTop(), get($("blk"), "top"), $("dy"))))) })))],
    {block: $("blk"), results: $("r")})

  // C19 587: a zero-length replace at a mark's end where the next bidi span starts
  {
    const atMarkEnd = (end: number) => decos(op("deco.markSpec", {from: 0, to: end, style: "color: red", inclusiveEnd: true}),
      op("deco.replaceSpec", {from: end, to: end, widget: "inline", inclusiveStart: true, inclusiveEnd: false}))
    F(PB(29, 20, 32, 33), "mut.scan.markEndAtSpanBoundary", [
      ...mnt("abc \u05d0\u05d1\u05d2", [atMarkEnd(4)]), layout(), st("r", sweep([add(dTop(), 11)], -4, 80, 1)),
      ...mnt("\u{1D400}bc \u05d0\u05d1\u05d2", [atMarkEnd(5)], "a"), layout("La", "a"),
      st("ra", map(ints(-4, 80, 1), "dx", rec({dx: $("dx"), at: capt(psc(add(cLeft("La"), $("dx")), add(dTop("La"), 11), undefined, "a"))}))),
      st("spans", op("spans", {of: op("view.bidiSpansOf", {view: V(), line: op("view.lineAt", {view: V(), pos: 0})})}))],
      {spans: $("spans"), results: $("r"), astral: $("ra")},
      {variant: "Hebrew, astral", note: "a mark over 'abc ' (0-4; 0-5 after the astral letter) with an inclusive end holds a zero-length replace widget at its end, which a non-inclusive end of the replace lets the mark cover (mirrors/cm6/state/src/rangeset.ts:855); the line's spans are a left-to-right one up to the mark's end and a right-to-left one after it"})
  }

  await b.close()
}

main().catch(e => { console.error(e); process.exit(1) })
