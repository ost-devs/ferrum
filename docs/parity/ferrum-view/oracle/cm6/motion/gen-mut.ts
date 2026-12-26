// S4 survivor generator of chunk `motion` (ferrum-view) (docs/parity/ferrum-view/cards/spec-auditor.md "motion part 1,
// survivors: bidi.ts and editorview.ts"; part 2, cursor.ts, appends to this file): the fixtures that kill T8's mutants
// of docs/parity/ferrum-view/raw/motion-mutants.jsonl which no earlier fixture told apart. It appends to
// docs/parity/ferrum-view/fixtures/motion.jsonl after gen-fix.ts's F0289 (fixtureWriter(path, false), ids from F0290);
// oracle/cm6/order.json runs it after gen-1.ts, gen-2.ts, gen-s4.ts, gen-s4-2.ts and gen-fix.ts. Run from the
// repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/motion/gen-mut.ts
// Each fixture is a program of interp.ts (its header documents every op; this file adds none), run in the page of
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
// Count: 9 fixtures, F0290 to F0298 (no seeded case: every case is fixed, built for the mutant it kills).
// Seed: none drawn (rng is not used).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: the empty line, the empty order (moveVisually), the fresh `types` array (the control of
//     mut.n1.runOverTwoIsolates);
//   single element, many: one to three isolates, three separators in a row, 600-line documents;
//   equal and duplicate elements, the same object reused: two CS in a row and three; bidiSpans arrays compared with
//     `same` before and after the update;
//   adjacent, overlapping, nested: two isolates apart and touching, an isolate nested at the start of another;
//   boundaries: the section start (an isolate at offset 0), the line start and end with assoc pointing out, the
//     viewport's edges (a drawn line above and below it);
//   consumer and extreme values: perLineTextDirection, which @codemirror/language's bidiIsolates turns on
//     (mirrors/cm6/language/src/isolate.ts:51);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: Latin, Hebrew, Arabic digits, an astral letter (U+1D400)
//     before or after the bidi text in each analysis case; line breaks do not reach a line's analysis;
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
const st = (as: string, e: any) => ({...e, as})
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

  await b.close()
}

main().catch(e => { console.error(e); process.exit(1) })
