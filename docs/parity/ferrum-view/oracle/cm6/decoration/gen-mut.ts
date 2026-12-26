// Survivor generator of chunk `decoration` (ferrum-view): the fixtures the S4 survivor run (docs/parity/ferrum-view/
// cards/spec-auditor.md "decoration, survivors (the pilot's first run)") wrote to tell apart T8's mutants that no
// earlier fixture killed (docs/parity/ferrum-view/raw/decoration-mutants.jsonl, rows `survived`). It appends to
// docs/parity/ferrum-view/fixtures/decoration.jsonl after gen-fix.ts's F0395 (fixtureWriter(path, false), ids from
// F0396); oracle/cm6/order.json runs it after gen-fix.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/decoration/gen-mut.ts
// Each fixture is a program of interp.ts (its header documents every op; this run added no op), run in the page of
// tools/cm6/browser.ts (linux), each program in a fresh document and realm. Case names start with "mut.", and each
// case's `note` names the mutant rows (ids of decoration-mutants.jsonl) it tells apart.
//
// Seed: none: every case is fixed (no draw from rng); the cases are the inputs each surviving mutant's forced side
// changes.
// Count: 12 fixtures.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: no visible range at all (a replaced range covering the whole viewport); a widget-less replace
//     (widget null) compared with one holding a widget;
//   single element / many: one cursor, one change; one visible range against none;
//   equal and duplicate elements: point decorations whose sides are equal and whose `block` differs; equal widgets
//     and equal `block` with one side differing;
//   adjacent, overlapping, nested: a replaced range touching the viewport's start, its end, or both;
//   boundaries: the viewport's edges in a 600-line document (a change after the viewport's end); a change at the
//     document's start moving the cursor's line start;
//   consumer and extreme values: block widgets with inlineOrder (merge/src/deco.ts:163 passes inlineOrder: false;
//     inlineOrder true is the WidgetDecorationSpec option), block and inline replaces with inclusive false;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: an astral variant of each positioned case (the line start,
//     the visible ranges, the match positions); the deco.eq cases hold no position;
//   100 times the typical size: the 600-line document (mut.md.changeAfterViewport).
import {openBrowser} from "@harness/browser"
import {fixtureWriter} from "@harness/lib"

const FIXTURES = "docs/parity/ferrum-view/fixtures/decoration.jsonl"
const FIRST_ID = 396
const A = "\u{1F600}"

// --- program builders (as in gen-s4.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => e.op == "map" ? {op: "let", value: e, as} : {...e, as}
const rec = (o: any) => op("record", {of: o})
const lst = (xs: any[]) => op("list", {of: xs})
const re = (source: string, flags: string) => op("regexp", {source, flags})
const mount = (doc: any, extensions: any[], as = "v") => [st(as, op("view.mount", {doc, extensions})), op("clock.advance", {ms: 100})]
const dispatch = (spec: any, view = "v") => op("view.dispatch", {view: $(view), spec})
const decoOf = (plugin = "p", view = "v") => op("plugin.decorations", {view: $(view), plugin: $(plugin)})
const listOf = (set: any) => op("set.list", {of: set})
const wd = (spec: any) => op("decoration.widget", {spec: rec(spec)})
const rp = (spec: any) => op("decoration.replace", {spec: rec(spec)})
const range = (deco: any, from: number, to?: number) => op("deco.range", {deco, from, ...(to !== undefined ? {to} : {})})

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "decoration"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let n = 0, t0 = Date.now()
  const F = (item: string, behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    const input = {steps, out, case: name, ...extra, engine}
    write(item, behaviors, input, b.run(input), `F${String(FIRST_ID + n).padStart(4, "0")}`); n++
  }

  // ===== active-line.ts:22: a document change that sets no selection recomputes the set (mutant 4: `||` R, the
  // decision read from selectionSet alone). The cursor sits on line 2; an insertion at 0 moves line 2's start.
  for (const [variant, insert] of [["ascii", "X"], ["astral", A]] as [string, string][])
    F("view.cm6.189", ["view.highlightActiveLine.B3"], "mut.al.docChangeNoSelection." + variant, [
      st("p", op("ext.activeLine")), ...mount("abc\ndef", [$("p")]),
      dispatch(rec({selection: rec({anchor: 5})})), st("before", listOf(decoOf())),
      dispatch(rec({changes: rec({from: 0, insert})})),
      st("sel", op("view.selection", {view: $("v")})), st("after", listOf(decoOf()))],
      {before: $("before"), selection: $("sel"), after: $("after")}, {note: "mutant 4"})

  // ===== decoration.ts:348-350: PointDecoration.eq compares `block`, startSide and endSide each on its own
  // (mutants 84, 86, 88: `&&` L, one comparison left out). Each pair is [a.eq(b), a's sides, b's sides, a's point
  // fields, b's point fields], in the order block widget with inlineOrder against inline widget, block replace against
  // inline replace (both non-inclusive), inclusiveStart replace against plain replace, inclusiveEnd against plain.
  const W = () => op("widget.make", {cls: "V"})
  const pair = (a: any, b: any) => lst([op("deco.eq", {a: $(a), b: $(b)}), op("deco.sides", {of: $(a)}), op("deco.sides", {of: $(b)}),
    op("deco.point", {of: $(a)}), op("deco.point", {of: $(b)})])
  F("view.cm6.124", ["view.Decoration.eq.B3"], "mut.eq.point.oneField", [
    st("w", W()),
    st("blockInlineOrder", wd({widget: $("w"), block: true, inlineOrder: true})), st("inline", wd({widget: $("w")})),
    st("blockNonInc", rp({block: true, inclusive: false})), st("inlineNonInc", rp({})),
    st("incStart", rp({inclusiveStart: true})), st("incEnd", rp({inclusiveEnd: true})),
    st("r", lst([pair("blockInlineOrder", "inline"), pair("blockNonInc", "inlineNonInc"), pair("incStart", "inlineNonInc"),
      pair("incEnd", "inlineNonInc")]))],
    {pairs: $("r")},
    {note: "mutants 84 (block), 86 (startSide), 88 (endSide)"})

  // ===== decoration.ts:376: widgetsEq when the receiver's widget is set and the other's is null (mutant 118: the
  // inner `a && b` L, so that a.compare(null) runs). Both orders, for a replace and for a widget decoration: results
  // in the order replace with widget first, replace without widget first, widget decoration with widget first,
  // widget decoration without widget first.
  const tryEq = (a: string, b: string) => op("try", {mode: "okValueOrError", steps: [st("eqResult", op("deco.eq", {a: $(a), b: $(b)}))], result: "eqResult"})
  F("view.cm6.124", ["view.Decoration.eq.B4", "view.Decoration.eq.B3"], "mut.eq.widgetVsNull", [
    st("w", W()),
    st("rpWidget", rp({widget: $("w")})), st("rpNone", rp({})),
    st("wdWidget", wd({widget: $("w")})), st("wdNone", wd({})),
    st("r", lst([tryEq("rpWidget", "rpNone"), tryEq("rpNone", "rpWidget"), tryEq("wdWidget", "wdNone"), tryEq("wdNone", "wdWidget")]))],
    {results: $("r")},
    {note: "mutant 118"})

  // ===== matchdecorator.ts:16-17: matchRanges with one visible range that is not the viewport, and with none
  // (the condition is `(A && B) && C`: A one visible range, B its start at the viewport's start, C its end at the
  // viewport's end. Mutant 133, the outer `&&` R, returns C: the fold at the start (A, C true, B false) and no visible
  // range (C reads visible[0], a TypeError). Mutant 134, the inner `&&` L, skips B: the fold at the start. Mutant
  // 135, the inner `&&` R, reads B when A is false: no visible range, a TypeError. The fold at the end (A, B true, C
  // false) turns no surviving mutant; it pins matchRanges' other side for a range cut at the end.)
  // A static replace of 20 or more characters (viewstate.ts:566-569, minimum point size 20) hides the line's end,
  // its start, or all of it; the regexp \d decorates through matcher.plugin, maxLength the default 1000.
  const line = "1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5"  // 49 characters, a digit at each even offset
  for (const [variant, pre] of [["ascii", ""], ["astral", A]] as [string, string][]) {
    const d = pre.length, len = d + line.length
    for (const [where, from, to, note] of [
      ["end", d + 20, len, "no surviving mutant: the fold at the end"], ["start", 0, d + 22, "mutants 133, 134"], ["all", 0, len, "mutants 133, 135"],
    ] as [string, number, number, string][]) {
      const hide = op("ext.decorations", {set: op("decoration.set", {of: [range(rp({}), from, to)]})})
      F("view.cm6.213", where == "all" ? ["view.matchRanges.B3"] : ["view.matchRanges.B2"], `mut.md.hidden.${where}.${variant}`, [
        st("re", re("\\d", "g")), st("mark", op("decoration.mark", {spec: rec({class: "m"})})),
        st("m", op("matcher.make", {regexp: $("re"), mode: "fn", deco: $("mark")})),
        st("p", op("matcher.plugin", {matcher: $("m")})), st("log", lst([])),
        ...mount(pre + line, [$("p"), hide, op("ext.exceptionSink", {log: $("log")})]),
        st("has", op("view.plugin", {view: $("v"), plugin: $("p")})),
        st("vp", op("view.viewport", {view: $("v")})), st("vis", op("view.visibleRanges", {view: $("v")})),
        st("calls", op("matcher.calls", {matcher: $("m")})), st("deco", listOf(decoOf()))],
        {plugin: $("has"), viewport: $("vp"), visible: $("vis"), calls: $("calls"), deco: $("deco"), log: $("log")}, {note})
    }
  }

  // ===== matchdecorator.ts:106: a change after the viewport's end is not counted (mutant 159: `&&` L, only
  // `to >= viewport.from` read): updateDeco returns the old set itself, unmapped (same: true), with no call.
  for (const [variant, first] of [["ascii", "line 0"], ["astral", A + "line 0"]] as [string, string][]) {
    const lines = [first]; for (let i = 1; i < 600; i++) lines.push("line " + i)
    const doc = lines.join("\n")
    F("view.cm6.214", ["view.MatchDecorator.updateDeco.B1", "view.MatchDecorator.updateDeco.B4"], "mut.md.changeAfterViewport." + variant, [
      st("re", re("\\d+", "g")), st("mark", op("decoration.mark", {spec: rec({class: "m"})})),
      st("m", op("matcher.make", {regexp: $("re"), mode: "fn", deco: $("mark")})),
      st("p", op("matcher.plugin", {matcher: $("m")})), ...mount(doc, [$("p")]),
      st("vp", op("view.viewport", {view: $("v")})), st("before", listOf(decoOf())), st("_calls", op("matcher.calls", {matcher: $("m")})),
      dispatch(rec({changes: rec({from: doc.length, insert: " 77"})})),
      st("vpAfter", op("view.viewport", {view: $("v")})), st("updates", op("matcher.updates", {matcher: $("m")})),
      st("calls", op("matcher.calls", {matcher: $("m")})), st("after", listOf(decoOf())), st("info", op("view.docInfo", {view: $("v")}))],
      {viewport: $("vp"), viewportAfter: $("vpAfter"), updates: $("updates"), calls: $("calls"), before: $("before"), after: $("after"),
        docInfo: $("info")}, {note: `mutant 159; the insertion is at ${doc.length}, the document's end`})
  }

  await b.close()
  console.error(`decoration gen-mut: ${n} fixtures, F${String(FIRST_ID).padStart(4, "0")} to F${String(FIRST_ID + n - 1).padStart(4, "0")}, ${((Date.now() - t0) / n).toFixed(0)} ms per program`)
}
main().catch(e => { console.error(e); process.exit(1) })
