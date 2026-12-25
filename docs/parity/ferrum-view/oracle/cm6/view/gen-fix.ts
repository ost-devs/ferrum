// S4 item 4 generator of chunk `view` (ferrum-view): the fixtures the item 4 fix run (docs/parity/ferrum-view/cards/
// spec-auditor.md "view with extension, item 4") wrote for the cases of S4 item 3's mismatches (raw/verify-drawn-4.jsonl,
// raw/verify-drawn-5.jsonl) that no earlier fixture of the behavior recorded. It appends to
// docs/parity/ferrum-view/fixtures/view.jsonl after gen-s4.ts's F0346 (fixtureWriter(path, false), ids from F0347);
// oracle/cm6/order.json runs it after gen-s4.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/view/gen-fix.ts
// Each fixture is a program of interp.ts (its header documents every op; this run added the ops of its section "Added
// by the S4 item 4 fix run"), run in the page of tools/cm6/browser.ts (linux), each program in a fresh document and
// realm. Case names start with "fix.".
//
// Seed: none: every case is fixed (no draw from rng); the cases are the probe cases the verifiers' notes name
// (.scratch/verifier/aa8bbfd32efaa4672/p_view.ts U2 and F0081, p_extra.ts U4; .scratch/verifier/a1d29ca0758459418/
// p_page.ts F0244.rtlEditor).
// Count: 6 fixtures.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an empty context string given to logException; a view whose plugin list destroy emptied; a page with
//     window.onerror null; no scroll margins (fix.scrollMargins.none);
//   single element / many: one sink against none; three plugins, one looked up before destroy, one not, one crashed;
//   equal and duplicate elements: the same plugin asked before and after destroy (the value compared with `same`);
//   adjacent, overlapping, nested: a foreign Line starting at 0 where the view's cache holds an entry from 0;
//   boundaries: foreign lines of 3, 4097 and 5000 UTF-16 code units against the 4096 limit; an astral line of 2049 code
//     points (4098 code units); a margin of 30 px at the scroller's bottom and 10 px at its top;
//   consumer and extreme values: the contexts cm6's own calls pass ("update listener", editorview.ts:340), and none;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ASCII, Hebrew and astral foreign lines in the bidi case; the
//     other cases measure no text;
//   100 times the typical size: a 500-line document for the scroll margins; foreign lines of 5000 code units.
import {openBrowser} from "@harness/browser"
import {fixtureWriter} from "@harness/lib"

const FIXTURES = "docs/parity/ferrum-view/fixtures/view.jsonl"
const FIRST_ID = 347
const ASTRAL = "\u{1D400}"

// --- program builders (as in gen-s4.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const rec = (o: any) => op("record", {of: o})
const lst = (xs: any[]) => op("list", {of: xs})
const copy = (log: string) => op("copy", {of: $(log)})
const newLog = (name = "log") => st(name, lst([]))
const tick = (ms = 50) => op("clock.advance", {ms})
const V = (name = "v") => $(name)
const lines = (count: number) => op("lines", {count})
const tall = (h: number) => op("ext.editorAttributes", {attrs: {style: `height: ${h}px`}})
const sIV = (pos: any, options?: any) => op("effect.scrollIntoView", options === undefined ? {pos} : {pos, options})
const dispatch = (args: any[], view = "v") => op("view.dispatch", {view: V(view), args})
const internal = (field: string, view = "v") => op("view.internal", {view: V(view), field})
const err = (message: string) => op("error.make", {message})
const logEx = (state: string, message: string, context?: string) =>
  op("logException", context === undefined ? {state: $(state), exception: err(message)} : {state: $(state), exception: err(message), context})

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "view"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let n = 0
  const F = (item: string, behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    const input = {steps, out, case: name, ...extra, engine}
    write(item, behaviors, input, b.run(input, 20000), `F${String(FIRST_ID + n).padStart(4, "0")}`); n++
  }

  // ===== EditorView.plugin after destroy (editorview.ts:616-621, :904-915): destroy empties the instance list (:907)
  // without clearing pluginMap, so a plugin looked up before destroy is still found in the cache and its destroyed
  // value returned; one not looked up before is searched in the empty list and gives null; a crashed one cached as
  // null stays null (view.EditorView.plugin.B2, B3; raw/verify-drawn-5.jsonl:8, :9, the verifier's U2).
  F("view.cm6.018", ["view.EditorView.plugin.B2", "view.EditorView.plugin.B3"], "fix.pluginAfterDestroy", [
    newLog(),
    st("p", op("plugin.define", {log: $("log"), name: "p", destroy: "log"})),
    st("q", op("plugin.define", {log: $("log"), name: "q", destroy: "log"})),
    st("r", op("plugin.define", {log: $("log"), name: "r", create: "throw"})),
    st("v", op("view.create", {config: {doc: "x", parent: true, extensions: [op("ext.exceptionSink", {log: $("log")}), $("p"), $("q"), $("r")]}})),
    tick(),
    dispatch([{selection: {anchor: 1}}]),
    st("pBefore", op("view.plugin", {view: V(), plugin: $("p")})),
    st("pValueBefore", op("view.pluginValue", {view: V(), plugin: $("p")})),
    st("rBefore", op("view.plugin", {view: V(), plugin: $("r")})),
    st("cacheBefore", rec({p: op("view.pluginMapHolds", {view: V(), plugin: $("p")}),
      q: op("view.pluginMapHolds", {view: V(), plugin: $("q")}), r: op("view.pluginMapHolds", {view: V(), plugin: $("r")})})),
    st("countBefore", internal("pluginCount")),
    op("view.destroy", {view: V()}),
    st("countAfter", internal("pluginCount")),
    st("pAfter", op("view.plugin", {view: V(), plugin: $("p")})),
    st("pValueAfter", op("view.pluginValue", {view: V(), plugin: $("p")})),
    st("pSameValue", op("same", {a: $("pValueBefore"), b: $("pValueAfter")})),
    st("qAfter", op("view.plugin", {view: V(), plugin: $("q")})),
    st("rAfter", op("view.plugin", {view: V(), plugin: $("r")})),
    st("cacheAfter", rec({p: op("view.pluginMapHolds", {view: V(), plugin: $("p")}),
      q: op("view.pluginMapHolds", {view: V(), plugin: $("q")}), r: op("view.pluginMapHolds", {view: V(), plugin: $("r")})})),
    st("log2", copy("log"))],
    {pBefore: $("pBefore"), rBefore: $("rBefore"), cacheBefore: $("cacheBefore"), countBefore: $("countBefore"),
      countAfter: $("countAfter"), pAfter: $("pAfter"), pSameValue: $("pSameValue"), qAfter: $("qAfter"),
      rAfter: $("rAfter"), cacheAfter: $("cacheAfter"), log: $("log2")})

  // ===== MaxBidiLine (editorview.ts:858-860, :1257): a Line longer than 4096 UTF-16 code units gets trivialOrder before
  // the cache is read, so an RTL view whose cache holds a fresh entry from 0 (the view's own line "abc") gives a foreign
  // long line starting at 0 the trivial order; a short foreign line from 0 is given the cached entry's order
  // (view.MaxBidiLine.view.B1; raw/verify-drawn-4.jsonl:37, the verifier's F0244.rtlEditor).
  F("view.cm6.044", ["view.MaxBidiLine.view.B1"], "fix.maxBidiLine.foreignLine", [
    st("v", op("view.create", {config: {doc: "abc", parent: true, extensions: [op("ext.theme", {spec: {".cm-content": {direction: "rtl"}}})]}})),
    tick(),
    st("dir", op("view.textDirectionAt", {view: V(), pos: 0})),
    st("own", op("view.bidiSpans", {view: V(), line: 1})),
    st("cacheOwn", internal("bidiCache")),
    st("longAscii", op("view.bidiSpansOf", {view: V(), text: op("repeat", {text: "a", count: 5000}), line: 1})),
    st("longHebrew", op("view.bidiSpansOf", {view: V(), text: op("repeat", {text: "א", count: 4097}), line: 1})),
    st("longAstral", op("view.bidiSpansOf", {view: V(), text: op("repeat", {text: ASTRAL, count: 2049}), line: 1})),
    st("cacheAfterLong", internal("bidiCache")),
    st("shortHebrew", op("view.bidiSpansOf", {view: V(), text: "אבג", line: 1})),
    st("cacheAfterShort", internal("bidiCache"))],
    {dir: $("dir"), own: $("own"), cacheOwn: $("cacheOwn"), longAscii: $("longAscii"), longHebrew: $("longHebrew"),
      longAstral: $("longAstral"), cacheAfterLong: $("cacheAfterLong"), shortHebrew: $("shortHebrew"),
      cacheAfterShort: $("cacheAfterShort")})

  // ===== logException's fallbacks without a sink (extension.ts:91-96): window.onerror only when defined, and the
  // context prefixed only when it is truthy (an empty string takes the console.error(e) branch); with a sink, the sink
  // alone (view.EditorView^exceptionSink.B1; raw/verify-drawn-5.jsonl:18, the verifier's F0081 rerun).
  F("view.cm6.061", ["view.EditorView^exceptionSink.B1"], "fix.logException.fallbacks", [
    newLog(),
    st("st0", op("state.create", {})),
    st("stSink", op("state.create", {extensions: [op("ext.exceptionSink", {log: $("log")})]})),
    op("page.capture", {log: $("log"), what: "console.error"}),
    logEx("stSink", "S1", ""),
    op("page.capture", {log: $("log"), what: "onerror", returns: false}),
    logEx("st0", "E1", ""), logEx("st0", "E2", "ctx2"), logEx("st0", "E3"),
    op("page.capture", {log: $("log"), what: "onerror", returns: true}),
    logEx("st0", "E4", "ctx4"),
    op("page.capture", {log: $("log"), what: "onerror-null"}),
    logEx("st0", "E5", "ctx5"), logEx("st0", "E6", ""), logEx("st0", "E7"),
    st("log2", copy("log"))],
    {log: $("log2")})
  // the same fallback through a call cm6 makes itself: a throwing update listener with window.onerror null
  F("view.cm6.061", ["view.EditorView^exceptionSink.B1"], "fix.logException.listenerNoOnerror", [
    newLog(),
    op("page.capture", {log: $("log"), what: "console.error"}),
    op("page.capture", {log: $("log"), what: "onerror-null"}),
    st("v", op("view.create", {config: {doc: "abc", parent: true, extensions: [
      op("ext.updateListener", {log: $("log"), name: "L", show: ["tr"], throws: "withTransactions"})]}})),
    tick(),
    dispatch([{selection: {anchor: 1}}]),
    tick(),
    st("log2", copy("log"))],
    {log: $("log2")})

  // ===== Rect in EditorView.scrollMargins (extension.ts:345, :361-375): the Partial<Rect> holds distances from the
  // scroller's sides, not client coordinates: with {bottom: 30, top: 10} a position scrolled to the end lies 30 px
  // higher, and one scrolled to the start 10 px lower, than without (view.Rect.bottom.B1; raw/verify-drawn-5.jsonl:33,
  // the verifier's U4). Line 100 of the "x" lines starts at 198, line 300 at 598.
  for (const [name, margins] of [["margins", {bottom: 30, top: 10}], ["none", null]] as [string, any][]) {
    F("view.cm6.195", ["view.Rect.bottom.B1", "view.EditorView^scrollMargins.B1"], `fix.scrollMargins.${name}`, [
      st("v", op("view.create", {config: {doc: lines(500), parent: true, extensions: [tall(200),
        ...(margins ? [op("ext.scrollMargins", {margins})] : [])]}})),
      tick(),
      dispatch([rec({effects: sIV(198, {y: "end"})})]),
      tick(),
      st("endTop", op("item", {of: op("view.scrollPos", {view: V()}), index: "top"})),
      st("endCoords", op("view.coordsAtPos", {view: V(), pos: 198})),
      dispatch([rec({effects: sIV(598, {y: "start"})})]),
      tick(),
      st("startTop", op("item", {of: op("view.scrollPos", {view: V()}), index: "top"})),
      st("startCoords", op("view.coordsAtPos", {view: V(), pos: 598})),
      st("scroller", op("view.scrollPos", {view: V()}))],
      {endTop: $("endTop"), endCoords: $("endCoords"), startTop: $("startTop"), startCoords: $("startCoords"),
        scroller: $("scroller")})
  }

  await b.close()
  console.log(`view gen-fix: ${n} fixtures`)
}
main().catch(e => { console.error(e); process.exit(1) })
