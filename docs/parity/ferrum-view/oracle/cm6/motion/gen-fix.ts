// S4 item 4 generator of chunk `motion` (ferrum-view) (docs/parity/ferrum-view/cards/spec-auditor.md "motion, item
// 4"): the fixtures of the claims S4 item 3's verifiers found crossed by no fixture (raw/verify-drawn-4.jsonl:43 on
// view.EditorView.bidiSpans.B4, :44 on view.EditorView^perLineTextDirection.B1). It appends to
// docs/parity/ferrum-view/fixtures/motion.jsonl after gen-s4-2.ts's F0287 (fixtureWriter(path, false), ids from
// F0288); oracle/cm6/order.json runs it after gen-1.ts, gen-2.ts, gen-s4.ts and gen-s4-2.ts. Run from the repository
// root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/motion/gen-fix.ts
// Each fixture is a program of interp.ts (its header documents every op; this run added view.bidiCache, under "S4
// item 4"), run in the page of tools/cm6/browser.ts (linux), each program in a fresh document and realm.
//
// The cases (the claim each crosses):
// - bidiSpans.cacheGrowth (built from the verifier's page probe case U1, .scratch/verifier/a1d29ca0758459418/
//   p_page.ts): the cache gains one fresh entry per line asked and none for a line asked again (editorview.ts:868);
//   an update keeps the entries, not fresh (editorview.ts:1278); after a reconfigure that changes the isolates, a line
//   whose carried entry fails isolatesEq gets a new entry with the isolate function called once (the isolates of the
//   failed comparison are reused, editorview.ts:866), and a line whose carried entry passes keeps its array.
// - lineBoundary.perLine (built from the verifier's page probe case U4): moveToLineBoundary on a wrapped line styled
//   direction: rtl in a left-to-right editor, and on a wrapped line styled direction: ltr in a right-to-left editor,
//   with perLineTextDirection on and off: the edge it hit-tests follows textDirectionAt(block.from) (cursor.ts:71-72).
//
// Count: 2 fixtures, F0288 and F0289 (no seeded case: both are fixed, built for the claim they cross).
// Seed: none drawn (rng is not used).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: the empty cache before the first bidiSpans call;
//   single element, many: one to three cache entries, one isolate per set;
//   equal and duplicate elements, the same object reused: a line asked twice (no new entry), arrays compared with
//     `same` across the reconfigure (an isolate list equal in content keeps the array);
//   adjacent, overlapping, nested: not applicable (one isolate per line);
//   boundaries: the line start (moveToLineBoundary from 0 with assoc 1), a wrap point (the hit of the first visual
//     line's far edge), the reconfigure as the update that ends the entries' freshness;
//   consumer and extreme values: perLineTextDirection, which @codemirror/language's bidiIsolates turns on
//     (mirrors/cm6/language/src/isolate.ts:51);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: Latin and Hebrew (BMP non-ASCII) text; the other classes do
//     not reach the cache's keys or the edge choice (positions there are block ends and hit-test results);
//   100 times the typical size: not applicable (the claims count entries and pick an edge).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/motion.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 288
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "motion") ITEM[r.id] = r.item_id }

const ev = (m: string, ns: number[]) => ns.map(n => `view.EditorView.${m}.B${n}`)
const LB = (...ns: number[]) => ev("moveToLineBoundary", ns)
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
const cur = (head: any, assoc = 0) => op("cursor", {head, assoc})
const rp = (e: any) => op("range.props", {of: e})
const theme = (spec: any) => op("ext.theme", {spec})
const WRAP = op("ext.lineWrapping")
const PERLINE = op("ext.perLine", {value: true})
const decos = (...of: any[]) => op("ext.decorations", {of})
const lineStyle = (at: number, style: string) => op("deco.line", {at, style})
const mount = (doc: any, extensions: any[], as = "v") => [st(as, op("view.mount", {doc, extensions})), adv(100)]
const V = (view = "v") => $(view)
const tda = (pos: any, view = "v") => op("view.textDirectionAt", {view: V(view), pos})
const mlb = (start: any, forward: boolean, view = "v") =>
  rp(op("view.moveToLineBoundary", {view: V(view), start, forward, includeWrap: true}))
const cache = (view = "v") => op("view.bidiCache", {view: V(view)})
const count = (of: any) => op("count", {of})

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

  // ---- bidiSpans: the cache's growth, and the isolates of a failed comparison reused (editorview.ts:861-869)
  {
    const iso = (from: number, to: number) => op("ext.isolateMarks", {ranges: [[from, to, "rtl"]], isolated: true, log: $("log")})
    const spans = (line: number, as: string) => st(as, op("view.bidiSpans", {view: V(), line}))
    const snap = (as: string) => st(as, rec({cache: cache(), isolateCalls: count($("log"))}))
    F(BS(4, 3, 1), "bidiSpans.cacheGrowth", [
      st("log", list()), st("c", op("compartment.make")),
      ...mount("aאb\ncבd\neגf", [op("compartment.of", {comp: $("c"), ext: iso(1, 2)})]),
      snap("k0"), spans(1, "a1"), snap("k1"), spans(2, "a2"), snap("k2"), spans(3, "a3"), snap("k3"),
      spans(1, "a1b"), snap("k4"),
      op("view.dispatch", {view: V(), spec: rec({effects: op("effect.reconfigure", {comp: $("c"), ext: iso(0, 2)})})}),
      snap("k5"), spans(1, "a1c"), snap("k6"), spans(2, "a2c"), snap("k7"),
      st("s1", op("spans", {of: $("a1")})), st("s1c", op("spans", {of: $("a1c")})),
      st("same1", op("same", {a: $("a1"), b: $("a1b")})), st("same1c", op("same", {a: $("a1"), b: $("a1c")})),
      st("same2c", op("same", {a: $("a2"), b: $("a2c")}))],
      {beforeFirstCall: $("k0"), afterLine1: $("k1"), afterLine2: $("k2"), afterLine3: $("k3"), afterLine1Again: $("k4"),
        afterReconfigure: $("k5"), afterLine1Miss: $("k6"), afterLine2Hit: $("k7"),
        line1Spans: $("s1"), line1SpansAfterReconfigure: $("s1c"), line1SameOnFreshHit: $("same1"),
        line1SameAfterReconfigure: $("same1c"), line2SameAfterReconfigure: $("same2c")},
      {variant: "Hebrew", note: "the isolate function (ext.isolateMarks, isolated) pushes on log at each call; the reconfigure moves line 1's isolate from 1-2 to 0-2 and leaves lines 2 and 3 without isolates; no clock.advance after the dispatch, so no measure runs between the calls"})
  }

  // ---- moveToLineBoundary: the edge choice follows the per-line direction on a wrapped line (cursor.ts:71-72)
  {
    const run = (doc: any, ext: any[], on: boolean, as: string) => [
      ...mount(doc, on ? [PERLINE, ...ext] : ext, as),
      st(as + "r", rec({dir0: tda(0, as), forward: mlb(cur(0, 1), true, as), backward: mlb(cur(0, 1), false, as)}))]
    const rtlLine = op("concat", {of: [op("repeat", {text: "אבג ", count: 60}), "\nab"]})
    const ltrLine = op("concat", {of: [op("repeat", {text: "abc ", count: 60}), "\nאב"]})
    const W300 = theme({"&": {width: "300px"}})
    const rtlExt = [WRAP, decos(lineStyle(0, "direction: rtl")), W300]
    const ltrExt = [WRAP, decos(lineStyle(0, "direction: ltr")), W300, theme({".cm-content": {direction: "rtl"}})]
    F(PL.concat(LB(5, 6), TDA(1, 2)), "lineBoundary.perLine", [
      ...run(rtlLine, rtlExt, true, "a"), ...run(rtlLine, rtlExt, false, "b"),
      ...run(ltrLine, ltrExt, true, "c"), ...run(ltrLine, ltrExt, false, "d")],
      {rtlLinePerLineOn: $("ar"), rtlLinePerLineOff: $("br"), ltrLineInRtlEditorPerLineOn: $("cr"), ltrLineInRtlEditorPerLineOff: $("dr")},
      {variant: "Hebrew", note: "line 1 (240 characters, wrapped in a 300 px editor) is styled direction: rtl in a left-to-right editor (a, b) and direction: ltr in a right-to-left editor (c, d); moveToLineBoundary from cursor(0, 1) with includeWrap true"})
  }

  await b.close()
}

main().catch(e => { console.error(e); process.exit(1) })
