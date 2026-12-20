// Generator of chunk `decoration` (ferrum-view): every fixture of docs/parity/ferrum-view/fixtures/decoration.jsonl.
// Run from the repository root (oracle/cm6/order.json names it; tools/spec_check.py runs it in a scratch copy):
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/decoration/gen.ts
// Each fixture is a program of interp.ts (its header documents every op), run in the page of tools/cm6/browser.ts
// (linux), each program in a fresh document and realm; the output is what the page gives for that input.
//
// Seed: 20261219 (rng of @harness/lib). Cases: the fixed cases below, which give the inputs the (a) run's probes
// (probe-decoration.ts, probe-page-match.ts, probe-page-ext.ts, probe-page-ext2.ts) reached, as programs, plus 24
// seeded cases: 12 random documents for MatchDecorator (createDeco, then 4 random edits each, every update recorded),
// 6 for highlightSpecialChars and 6 for highlightWhitespace and highlightTrailingWhitespace; then, appended by the S2
// fix run, the TabWidget cases (probe-page-tab.ts) and the empty match of MatchDecorator, run with a limit of 2000 ms
// (`b.run(input, 2000)`), which records {"timeout": 2000}.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: the empty document (highlightActiveLine, placeholder), Decoration.set([]), addRange on [], a
//     MatchDecorator with no match; single element: one range, one match, one selection range; many: the random docs;
//   equal and duplicate elements, the same object reused: Decoration.eq on equal specs, one widget object in two
//     decorations, one regexp object in two highlightSpecialChars configs, the cached decoration per code (one
//     Decoration object for every match of a code);
//   adjacent, overlapping, nested: addRange touching and overlapping, overlapping ranges in Decoration.set (a next
//     layer), runs of spaces (adjacent one-character marks), selection ranges merged; unsorted input: Decoration.set
//     with and without sort, a decorate that adds out of order, addRange with an earlier range second;
//   boundaries: insertions and deletions at a range's start and end and just outside, the document's start and end,
//     line ends (trailing whitespace), the viewport's edges in a 600-line document (a change before the viewport),
//     visible ranges cut by a replaced range, maxLength 0 and 3 and the default;
//   consumer and extreme values: widget sides 0, ±1, ±10000, ±20000 (clamped), ±0.5, NaN, a string; block and
//     inlineOrder (merge's block spacers, side -1 and 1); lint's inclusiveEnd mark; language's isolate mark
//     (inclusive with attributes); fold's replace with a widget; the view's own gap replace (isBlockGap); estimated
//     heights -1, 0, 4, 5, 10 and line breaks 0, 1, 2; tabSize 4 and 8; editors scaled by 1.5, 1.3 and 0.7 (fractional
//     tab widths); a regexp with an empty match (the loop that does not end);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: in the MatchDecorator text cases, the special characters'
//     documents, the active line's text case and the random documents; insertions of an astral character in the
//     mapping cases;
//   100 times the typical size: "ab " × 10000 (a 30,000-character line cut by line gaps) for highlightWhitespace and
//     highlightTrailingWhitespace, and a 600-line document for the viewport cases.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng} from "@harness/lib"

const FIXTURES = "docs/parity/ferrum-view/fixtures/decoration.jsonl"
const SEED = 20261219
const R = rng(SEED)

// --- program builders
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
// a step storing an expression's value (a `map` is stored through `let`: its own `as` names its element)
const st = (as: string, e: any) => e.op == "map" ? {op: "let", value: e, as} : {...e, as}
const let_ = (v: any) => op("let", {value: v})
const rec = (o: any) => op("record", {of: o})
const lst = (xs: any[]) => op("list", {of: xs})
const cap = (e: any) => op("capture", {do: e})
const re = (source: string, flags: string) => op("regexp", {source, flags})
const mount = (doc: any, extensions: any[], as = "v") => [st(as, op("view.mount", {doc, extensions})), op("clock.advance", {ms: 100})]
const dispatch = (spec: any, view = "v") => op("view.dispatch", {view: $(view), spec})
const decoOf = (plugin = "p", view = "v") => op("plugin.decorations", {view: $(view), plugin: $(plugin)})
const listOf = (set: any) => op("set.list", {of: set})
// a description of each decoration of a set from a special-characters plugin: [class of the widget, code, width]
const scValues = (set: any) => op("map", {over: op("set.values", {of: set}), as: "x",
  do: lst([op("widget.internal", {of: op("deco.widget", {of: $("x")}), name: "class"}),
    op("widget.internal", {of: op("deco.widget", {of: $("x")}), name: "code"}),
    op("widget.internal", {of: op("deco.widget", {of: $("x")}), name: "width"})])})
const classes = (set: any) => op("map", {over: op("set.values", {of: set}), as: "x", do: op("item", {of: op("deco.spec", {of: $("x")}), index: "class"})})

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "decoration"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES)
  let n = 0, t0 = Date.now()
  /** One fixture: a program of `steps` and the `out` template. */
  const F = async (item: string, behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    const input = {steps, out, case: name, ...extra, engine}
    write(item, behaviors, input, b.run(input)); n++
  }

  // ===== decoration.ts: constructors, sides, mapping modes
  const markSpecs: [string, any, string[]][] = [
    ["plain", {}, ["view.MarkDecorationSpec.inclusive.B1"]],
    ["inclusive", {inclusive: true}, ["view.MarkDecorationSpec.inclusive.B1"]],
    ["inclusiveTruthy", {inclusive: "yes"}, ["view.MarkDecorationSpec.inclusive.B1"]],
    ["inclusiveUndefined", {inclusive: {js_undefined: true}}, ["view.MarkDecorationSpec.inclusive.B1"]],
    ["incStart", {inclusiveStart: true}, ["view.MarkDecorationSpec.inclusiveStart.B1"]],
    ["incEnd", {inclusiveEnd: true}, ["view.MarkDecorationSpec.inclusiveEnd.B1"]],
    ["incTrueStartFalse", {inclusive: true, inclusiveStart: false}, ["view.MarkDecorationSpec.inclusiveStart.B1"]],
    ["incFalseEndTrue", {inclusive: false, inclusiveEnd: true}, ["view.MarkDecorationSpec.inclusiveEnd.B1"]],
    ["incStartNull", {inclusive: true, inclusiveStart: null}, ["view.MarkDecorationSpec.inclusiveStart.B1"]],
    ["lint", {class: "cm-lintRange cm-lintRange-error", inclusiveEnd: true, diagnostics: [1]}, ["view.MarkDecorationSpec.inclusiveEnd.B1"]],
    ["isolate", {attributes: {dir: "rtl"}, inclusive: true, bidiIsolate: 1}, ["view.MarkDecorationSpec.inclusive.B1"]],
    ["tag", {tagName: "ins", class: "cm-insertedLine"}, ["view.Decoration^mark.B3"]],
    ["tagEmpty", {tagName: ""}, ["view.Decoration^mark.B3"]],
    ["classAndAttrs", {class: "c", attributes: {title: "t", class: "a"}}, ["view.Decoration^mark.B4"]],
    ["styleClass", {class: "x", attributes: {class: "y", style: "color: red"}}, ["view.Decoration^mark.B4"]],
    ["classOnly", {class: "c"}, ["view.Decoration^mark.B5"]],
    ["classEmpty", {class: ""}, ["view.Decoration^mark.B5"]],
  ]
  for (const [name, spec, bs] of markSpecs)
    await F("view.cm6.125", ["view.Decoration^mark.B1", "view.getInclusive.B1", "view.Decoration.B2", "view.Decoration.B3", "view.Decoration.B4", ...bs], "mark." + name,
      [st("d", op("decoration.mark", {spec: let_(spec)})), st("s", op("deco.sides", {of: $("d")})), st("pt", op("deco.point", {of: $("d")})),
       st("at", op("deco.markAttrs", {of: $("d")}))],
      {sides: $("s"), point: $("pt"), attrs: $("at")})
  // the spec object is the caller's own, for every kind (Decoration.B1, spec.B1)
  for (const kind of ["mark", "widget", "replace", "line"]) {
    const spec: any = {class: "x", diagnostics: lst([1])}
    if (kind == "widget" || kind == "replace") spec.widget = op("widget.make", {cls: "V"})
    await F(kind == "mark" ? "view.cm6.122" : "view.cm6.123", ["view.Decoration.B1", "view.Decoration.spec.B1"], "spec." + kind,
      [st("spec", rec(spec)), st("d", op("decoration." + kind, {spec: $("spec")})), st("same", op("same", {a: op("deco.spec", {of: $("d")}), b: $("spec")})),
       st("diag", op("item", {of: op("item", {of: op("deco.spec", {of: $("d")}), index: "diagnostics"}), index: 0}))],
      {same: $("same"), diagnostics0: $("diag")})
  }
  // mark attrs: shared objects and a later mutation (mark.B4, mark.B5)
  {
    const attrsOf = (d: string) => op("deco.attrsObject", {of: $(d)})
    await F("view.cm6.125", ["view.Decoration^mark.B4", "view.Decoration^mark.B5"], "mark.attrsIdentity",
      [st("attrs", let_({title: "t", class: "a"})),
       st("d1", op("decoration.mark", {spec: rec({class: "c", attributes: $("attrs")})})),
       st("d2", op("decoration.mark", {spec: rec({attributes: $("attrs")})})),
       st("d3", op("decoration.mark", {spec: let_({})})), st("d4", op("decoration.mark", {spec: let_({})})),
       st("d5", op("decoration.mark", {spec: let_({class: ""})})),
       st("combinedIsAttrs", op("same", {a: attrsOf("d1"), b: $("attrs")})),
       st("sharesAttrs", op("same", {a: attrsOf("d2"), b: $("attrs")})),
       st("emptyShared", op("same", {a: attrsOf("d3"), b: attrsOf("d4")})),
       st("classEmptyShared", op("same", {a: attrsOf("d5"), b: attrsOf("d3")})),
       op("assign", {of: $("attrs"), key: "title", value: "changed"}),
       st("d2After", op("deco.markAttrs", {of: $("d2")})), st("d1After", op("deco.markAttrs", {of: $("d1")}))],
      {combinedIsAttrs: $("combinedIsAttrs"), sharesAttrs: $("sharesAttrs"), emptyShared: $("emptyShared"), classEmptyShared: $("classEmptyShared"),
       d2After: $("d2After"), d1After: $("d1After")})
  }
  // widgets
  const V = () => op("widget.make", {cls: "V"})
  const Wd = (args: any) => op("widget.make", {cls: "W", id: 1, ...args})
  const widgetSpecs: [string, any, string[]][] = [
    ["s0", {widget: V()}, ["view.WidgetDecorationSpec.side.B1"]], ["s1", {widget: V(), side: 1}, ["view.WidgetDecorationSpec.side.B1"]],
    ["sm1", {widget: V(), side: -1}, ["view.WidgetDecorationSpec.side.B1"]], ["s10000", {widget: V(), side: 10000}, ["view.WidgetDecorationSpec.side.B1"]],
    ["s20000", {widget: V(), side: 20000}, ["view.WidgetDecorationSpec.side.B1"]], ["sm20000", {widget: V(), side: -20000}, ["view.WidgetDecorationSpec.side.B1"]],
    ["sHalf", {widget: V(), side: 0.5}, ["view.WidgetDecorationSpec.side.B1"]], ["sMinusHalf", {widget: V(), side: -0.5}, ["view.WidgetDecorationSpec.side.B1"]],
    ["sNaN", {widget: V(), side: {js_number: "NaN"}}, ["view.WidgetDecorationSpec.side.B1"]], ["sString", {widget: V(), side: "1"}, ["view.WidgetDecorationSpec.side.B1"]],
    ["blk0", {widget: V(), block: true}, ["view.WidgetDecorationSpec.block.B1", "view.Decoration.B6"]],
    ["blk1", {widget: V(), block: true, side: 1}, ["view.WidgetDecorationSpec.block.B1", "view.Decoration.B6"]],
    ["blkm1", {widget: V(), block: true, side: -1}, ["view.WidgetDecorationSpec.block.B1", "view.Decoration.B6"]],
    ["blkIO1", {widget: V(), block: true, side: 1, inlineOrder: true}, ["view.WidgetDecorationSpec.inlineOrder.B1", "view.Decoration.B6"]],
    ["blkIOm1", {widget: V(), block: true, side: -1, inlineOrder: true}, ["view.WidgetDecorationSpec.inlineOrder.B1", "view.Decoration.B6"]],
    ["inlIO", {widget: V(), side: 1, inlineOrder: true}, ["view.WidgetDecorationSpec.inlineOrder.B1"]],
    ["noWidget", {}, ["view.WidgetDecorationSpec.widget.B1"]], ["blockTruthy", {widget: V(), block: 1}, ["view.WidgetDecorationSpec.block.B1"]],
    ["h4", {widget: Wd({estimatedHeight: 4})}, ["view.Decoration.B7"]], ["h5", {widget: Wd({estimatedHeight: 5})}, ["view.Decoration.B7"]],
    ["lb1", {widget: Wd({lineBreaks: 1})}, ["view.Decoration.B7"]], ["hm1", {widget: Wd({})}, ["view.Decoration.B7"]],
    ["h0", {widget: Wd({estimatedHeight: 0})}, ["view.Decoration.B7"]],
  ]
  for (const [name, spec, bs] of widgetSpecs)
    await F("view.cm6.126", ["view.Decoration^widget.B1", "view.Decoration.B2", "view.Decoration.B4", "view.Decoration.B8", ...bs], "widget." + name,
      [st("d", op("decoration.widget", {spec: rec(spec)})), st("s", op("deco.sides", {of: $("d")})), st("pt", op("deco.point", {of: $("d")})),
       st("w", op("not", {of: op("not", {of: op("deco.widget", {of: $("d")})})}))],
      {sides: $("s"), point: $("pt"), hasWidget: $("w")})
  const replaceSpecs: [string, any, string[]][] = [
    ["plain", {}, ["view.ReplaceDecorationSpec.inclusive.B1"]], ["inclusive", {inclusive: true}, ["view.ReplaceDecorationSpec.inclusive.B1"]],
    ["incStart", {inclusiveStart: true}, ["view.ReplaceDecorationSpec.inclusiveStart.B1"]], ["incEnd", {inclusiveEnd: true}, ["view.ReplaceDecorationSpec.inclusiveEnd.B1"]],
    ["block", {block: true}, ["view.ReplaceDecorationSpec.block.B1", "view.ReplaceDecorationSpec.inclusive.B1"]],
    ["blockNonInc", {block: true, inclusive: false}, ["view.ReplaceDecorationSpec.block.B1", "view.ReplaceDecorationSpec.inclusive.B1"]],
    ["blockIncStartFalse", {block: true, inclusiveStart: false}, ["view.ReplaceDecorationSpec.inclusiveStart.B1"]],
    ["blockIncEndFalse", {block: true, inclusiveEnd: false}, ["view.ReplaceDecorationSpec.inclusiveEnd.B1"]],
    ["gap", {isBlockGap: true}, ["view.Decoration^replace.B2"]], ["gapBlockInclusive", {isBlockGap: true, inclusive: true, block: true}, ["view.Decoration^replace.B2"]],
    ["widget", {widget: V()}, ["view.ReplaceDecorationSpec.widget.B1"]], ["widgetH", {widget: Wd({estimatedHeight: 10})}, ["view.ReplaceDecorationSpec.widget.B1", "view.Decoration.B7"]],
    ["widgetLb", {widget: Wd({lineBreaks: 2})}, ["view.ReplaceDecorationSpec.widget.B1", "view.Decoration.B7"]],
    ["blockWidget", {widget: V(), block: true}, ["view.ReplaceDecorationSpec.block.B1", "view.Decoration.B7"]],
  ]
  for (const [name, spec, bs] of replaceSpecs)
    await F("view.cm6.127", ["view.Decoration^replace.B1", "view.Decoration.B5", "view.Decoration.B8", "view.getInclusive.B1", ...bs], "replace." + name,
      [st("d", op("decoration.replace", {spec: rec(spec)})), st("s", op("deco.sides", {of: $("d")})), st("pt", op("deco.point", {of: $("d")}))],
      {sides: $("s"), point: $("pt")})
  await F("view.cm6.128", ["view.Decoration^line.B1", "view.Decoration.B9", "view.Decoration.B2", "view.Decoration.B3"], "line",
    [st("d", op("decoration.line", {spec: let_({class: "x"})})), st("s", op("deco.sides", {of: $("d")})), st("pt", op("deco.point", {of: $("d")})),
     st("w", op("deco.widget", {of: $("d")}))],
    {sides: $("s"), point: $("pt"), widget: $("w")})

  // WidgetType defaults, one fixture per item
  const v1v2 = [st("v1", V()), st("v2", V())]
  await F("view.cm6.134", ["view.WidgetType.eq.B1", "view.WidgetType.eq.B2"], "widgetDefaults.eq",
    [...v1v2, st("w1", Wd({})), st("w1b", Wd({})), st("w2", op("widget.make", {cls: "W", id: 2})), st("w2sub", op("widget.make", {cls: "W2", id: 1})),
     st("eq", op("widget.call", {of: $("v1"), method: "eq", other: $("v2")})),
     st("vSelf", op("widget.compare", {a: $("v1"), b: $("v1")})), st("vOther", op("widget.compare", {a: $("v1"), b: $("v2")})),
     st("wEq", op("widget.compare", {a: $("w1"), b: $("w1b")})), st("wNeq", op("widget.compare", {a: $("w1"), b: $("w2")})),
     st("wVsV", op("widget.compare", {a: $("w1"), b: $("v1")})), st("wVsSub", op("widget.compare", {a: $("w1"), b: $("w2sub")})),
     st("wSelf", op("widget.compare", {a: $("w1"), b: $("w1")}))],
    {eq: $("eq"), vSelf: $("vSelf"), vOther: $("vOther"), wEq: $("wEq"), wNeq: $("wNeq"), wVsV: $("wVsV"), wVsSub: $("wVsSub"), wSelf: $("wSelf")})
  await F("view.cm6.132", ["view.WidgetType.B1", "view.WidgetType.B2"], "widgetDefaults.flags",
    [...v1v2, st("h", op("widget.internal", {of: $("v1"), name: "isHidden"})), st("e", op("widget.internal", {of: $("v1"), name: "editable"})),
     st("ig", op("widget.call", {of: $("v1"), method: "ignoreEvent"}))], {isHidden: $("h"), editable: $("e"), ignoreEvent: $("ig")})
  await F("view.cm6.135", ["view.WidgetType.updateDOM.decoration.B1"], "widgetDefaults.updateDOM",
    [...v1v2, st("u", op("widget.call", {of: $("v1"), method: "updateDOM", other: $("v2")}))], {updateDOM: $("u")})
  await F("view.cm6.136", ["view.WidgetType.estimatedHeight.decoration.B1"], "widgetDefaults.estimatedHeight",
    [...v1v2, st("h", op("widget.get", {of: $("v1"), name: "estimatedHeight"}))], {estimatedHeight: $("h")})
  await F("view.cm6.137", ["view.WidgetType.lineBreaks.decoration.B1"], "widgetDefaults.lineBreaks",
    [...v1v2, st("l", op("widget.get", {of: $("v1"), name: "lineBreaks"}))], {lineBreaks: $("l")})
  await F("view.cm6.139", ["view.WidgetType.coordsAt.decoration.B1"], "widgetDefaults.coordsAt",
    [...v1v2, st("c", op("widget.call", {of: $("v1"), method: "coordsAt"}))], {coordsAt: $("c")})
  await F("view.cm6.140", ["view.WidgetType.destroy.decoration.B1"], "widgetDefaults.destroy",
    [...v1v2, st("d", op("widget.call", {of: $("v1"), method: "destroy"}))], {destroy: $("d")})
  // hasHeight with estimatedHeight -1, 0, 4 and no widget (Decoration.B4)
  await F("view.cm6.122", ["view.Decoration.B4"], "hasHeight",
    [st("r", op("map", {over: lst([Wd({estimatedHeight: -1}), Wd({estimatedHeight: 0}), Wd({estimatedHeight: 4})]), as: "w",
       do: op("item", {of: op("deco.point", {of: op("decoration.widget", {spec: rec({widget: $("w")})})}), index: "hasHeight"})})),
     st("none", op("item", {of: op("deco.point", {of: op("decoration.widget", {spec: let_({})})}), index: "hasHeight"}))],
    {withWidget: $("r"), noWidget: $("none")})

  // equality
  const mk = (spec: any) => op("decoration.mark", {spec: let_(spec)})
  const ln = (spec: any) => op("decoration.line", {spec: let_(spec)})
  const eqOf = (a: any, b: any) => op("deco.eq", {a, b})
  await F("view.cm6.124", ["view.Decoration.eq.B1"], "eq.mark",
    [st("m", mk({class: "a"})),
     st("r", lst([eqOf($("m"), $("m")), eqOf(mk({class: "a"}), mk({class: "a"})), eqOf(mk({class: "a"}), mk({class: "b"})),
       eqOf(mk({class: "a", inclusive: true}), mk({class: "a"})), eqOf(mk({class: "a", tagName: "ins"}), mk({class: "a"})),
       eqOf(mk({class: "a"}), mk({attributes: {class: "a"}})), eqOf(mk({class: "a", diagnostics: [1]}), mk({class: "a", diagnostics: [2]})),
       eqOf(mk({class: "a", bidiIsolate: 0}), mk({class: "a", bidiIsolate: 1})), eqOf(mk({attributes: {a: "1", b: "2"}}), mk({attributes: {b: "2", a: "1"}})),
       eqOf(mk({class: "a"}), ln({class: "a"})), eqOf(mk({}), mk({attributes: {}}))]))],
    {results: $("r")})
  await F("view.cm6.124", ["view.Decoration.eq.B2"], "eq.line",
    [st("l", ln({class: "a"})),
     st("r", lst([eqOf($("l"), $("l")), eqOf(ln({class: "a"}), ln({class: "a"})), eqOf(ln({}), ln({class: null})), eqOf(ln({class: ""}), ln({})),
       eqOf(ln({attributes: {}}), ln({})), eqOf(ln({class: "a"}), ln({attributes: {class: "a"}})), eqOf(ln({class: "a"}), mk({class: "a"})),
       eqOf(ln({attributes: {x: "1"}}), ln({attributes: {x: "2"}}))]))],
    {results: $("r")})
  const wd = (spec: any) => op("decoration.widget", {spec: rec(spec)})
  const rp = (spec: any) => op("decoration.replace", {spec: rec(spec)})
  await F("view.cm6.124", ["view.Decoration.eq.B3", "view.Decoration.eq.B4"], "eq.point",
    [st("v1", V()), st("v2", V()), st("w1", Wd({})), st("w1b", Wd({})), st("w2", op("widget.make", {cls: "W", id: 2})),
     st("r", lst([eqOf(wd({widget: $("v1")}), wd({widget: $("v1")})), eqOf(wd({widget: $("v1")}), wd({widget: $("v2")})),
       eqOf(wd({widget: $("w1")}), wd({widget: $("w1b")})), eqOf(wd({widget: $("w1")}), wd({widget: $("w2")})),
       eqOf(wd({widget: $("w1")}), wd({widget: $("w1"), side: 1})), eqOf(wd({widget: $("w1")}), wd({widget: $("w1"), block: true})),
       eqOf(wd({}), wd({})), eqOf(wd({}), wd({widget: $("w1")})), eqOf(rp({}), rp({})), eqOf(rp({}), rp({inclusive: true})),
       eqOf(rp({widget: $("w1")}), rp({widget: $("w1b")})), eqOf(wd({widget: $("w1"), diagnostics: lst([1])}), wd({widget: $("w1"), diagnostics: lst([2])})),
       eqOf(wd({widget: $("w1")}), mk({class: "a"})), eqOf(rp({block: true}), rp({block: true})), eqOf(rp({}), rp({block: true}))]))],
    {results: $("r")})

  // range checks; each with the positions of an astral character of a document as its astral case
  const rangeCase = async (item: string, bs: string[], name: string, make: any, calls: [number, number?][]) => {
    const steps: any[] = [st("d", make), st("doc", op("state.create", {doc: "a\u{1F600}b", extensions: []})), st("len", op("state.docLength", {of: $("doc")}))]
    const outs: any[] = []
    for (const [f, t] of calls) outs.push(cap(op("range.fields", {of: op("deco.range", t === undefined ? {deco: $("d"), from: f} : {deco: $("d"), from: f, to: t})})))
    steps.push(st("r", lst(outs)))
    await F(item, bs, name, steps, {docLength: $("len"), results: $("r")})
  }
  await rangeCase("view.cm6.125", ["view.Decoration^mark.B6"], "rangeChecks.mark", mk({}), [[1, 1], [2, 1], [1], [1, 2], [{js_number: "NaN"} as any, 2], [1, 3], [3, 3]])
  await rangeCase("view.cm6.128", ["view.Decoration^line.B1"], "rangeChecks.line", ln({}), [[3, 4], [4, 3], [3], [1, 1], [3, 3]])
  await rangeCase("view.cm6.126", ["view.Decoration^widget.B3"], "rangeChecks.widget", wd({widget: V()}), [[1, 2], [2, 1], [1], [1, 3], [3]])
  for (const [name, spec] of [["plain", {}], ["inclusive", {inclusive: true}], ["incStart", {inclusiveStart: true}], ["incEnd", {inclusiveEnd: true}],
                              ["block", {block: true}], ["blockNonInc", {block: true, inclusive: false}], ["gap", {isBlockGap: true}]] as [string, any][])
    await rangeCase("view.cm6.127", ["view.Decoration^replace.B4"], "rangeChecks.replace." + name, rp(spec), [[2, 1], [1, 1], [1, 3], [3, 3]])

  // Decoration.set
  const setCase = async (bs: string[], name: string, steps: any[], out: any, item = "view.cm6.129") => F(item, bs, name,
    [st("m", mk({class: "a"})), st("w", wd({widget: V()})), st("wA", wd({widget: V(), side: 1})), ...steps], out)
  const R_ = (d: string, f: number, t?: number) => op("deco.range", t === undefined ? {deco: $(d), from: f} : {deco: $(d), from: f, to: t})
  await setCase(["view.Decoration^set.B1", "view.DecorationSet.B1"], "set.sorted", [st("s", cap(listOf(op("decoration.set", {of: [R_("m", 0, 2), R_("w", 1), R_("m", 1, 3)]}))))], {list: $("s")})
  await setCase(["view.Decoration^set.B1"], "set.unsorted", [st("s", cap(listOf(op("decoration.set", {of: [R_("m", 1, 3), R_("w", 1)]}))))], {list: $("s")})
  await setCase(["view.Decoration^set.B1"], "set.unsortedSorted", [st("s", cap(listOf(op("decoration.set", {of: [R_("m", 1, 3), R_("w", 1), R_("wA", 0)], sort: true}))))], {list: $("s")})
  await setCase(["view.Decoration^set.B1"], "set.unsortedSortFalse", [st("s", cap(listOf(op("decoration.set", {of: [R_("m", 1, 3), R_("w", 1)], sort: false}))))], {list: $("s")})
  await setCase(["view.Decoration^set.B1"], "set.sameFromStartSide", [st("s", cap(listOf(op("decoration.set", {of: [R_("m", 1, 3), R_("m", 1, 2)]}))))], {list: $("s")})
  await setCase(["view.Decoration^set.B1"], "set.single", [st("s", cap(listOf(op("decoration.set", {of: R_("m", 0, 1)}))))], {list: $("s")})
  await setCase(["view.Decoration^set.B1", "view.Decoration^set.B2"], "set.astral",
    [st("doc", op("state.create", {doc: "a\u{1F600}b\u{1D400}", extensions: []})), st("len", op("state.docLength", {of: $("doc")})),
     st("s", cap(listOf(op("decoration.set", {of: [R_("m", 1, 3), R_("w", 3), R_("m", 3, 6), R_("m", 1, 6)], sort: true}))))], {docLength: $("len"), list: $("s")})
  await setCase(["view.Decoration^set.B3", "view.Decoration^none.B1"], "set.empty",
    [st("e", op("decoration.set", {of: []})), st("same", op("same", {a: $("e"), b: op("decoration.none")})),
     st("noneIsEmpty", op("same", {a: op("decoration.none"), b: op("rangeset.empty")})), st("size", op("set.size", {of: op("decoration.none")})),
     st("sortedEmpty", op("same", {a: op("decoration.set", {of: [], sort: true}), b: op("decoration.none")}))],
    {same: $("same"), noneIsEmpty: $("noneIsEmpty"), size: $("size"), sortedEmpty: $("sortedEmpty")}, "view.cm6.130")
  await setCase(["view.Decoration^set.B2"], "set.stable",
    [st("x", mk({class: "x"})), st("y", mk({class: "y"})), st("s", op("decoration.set", {of: [R_("y", 2, 3), R_("x", 1, 2), R_("y", 1, 2)], sort: true})),
     st("l", listOf($("s"))), st("c", classes($("s")))], {list: $("l"), classes: $("c")})
  await setCase(["view.Decoration^set.B2"], "set.overlap",
    [st("s", op("decoration.set", {of: [R_("m", 0, 5), R_("m", 1, 2)]})), st("size", op("set.size", {of: $("s")})),
     st("layer", op("set.hasNextLayer", {of: $("s")})), st("l", listOf($("s")))], {size: $("size"), nextLayer: $("layer"), list: $("l")})

  // mapping through insertions (one "X" and one astral character) at a range's edges, and deletions around it
  const mapCase = async (item: string, bs: string[], name: string, make: any, from: number, to: number) => {
    const steps: any[] = [st("d", make), st("edge", mk({class: "edge"})), st("s", op("decoration.set", {of: [R_("edge", 0, 1), R_("d", from, to), R_("edge", 8, 9)], sort: true}))]
    const res: any = {}
    for (const [k, ch] of [["ins", "X"], ["insAstral", "\u{1F600}"]] as [string, string][])
      for (const at of [from - 1, from, to, to + 1]) { steps.push(st(`${k}${at}`, listOf(op("set.map", {of: $("s"), changes: {from: at, insert: ch}, length: 10})))); res[`${k}At${at}`] = $(`${k}${at}`) }
    for (const [k, f, t] of [["delBefore", from - 1, from], ["delAfter", to, to + 1], ["delAround", from - 1, to + 1], ["delInside", from, to], ["delStart", from, from + 1]] as [string, number, number][]) {
      if (t <= f) continue
      steps.push(st(k, listOf(op("set.map", {of: $("s"), changes: {from: f, to: t}, length: 10})))); res[k] = $(k)
    }
    steps.push(st("replAstral", listOf(op("set.map", {of: $("s"), changes: {from: from - 1, to: from, insert: "\u{1D400}"}, length: 10})))); res.replaceBeforeAstral = $("replAstral")
    await F(item, ["view.DecorationSet.B1", ...bs], name, steps, res)
  }
  await mapCase("view.cm6.125", ["view.Decoration^mark.B2", "view.Decoration.B8"], "map.markNonInc", mk({}), 3, 5)
  await mapCase("view.cm6.125", ["view.Decoration^mark.B2"], "map.markInc", mk({inclusive: true}), 3, 5)
  await mapCase("view.cm6.126", ["view.Decoration^widget.B2", "view.Decoration.B8"], "map.widgetSide0", wd({widget: V()}), 3, 3)
  await mapCase("view.cm6.126", ["view.Decoration^widget.B2", "view.Decoration.B8"], "map.widgetSide1", wd({widget: V(), side: 1}), 3, 3)
  await mapCase("view.cm6.126", ["view.Decoration^widget.B2", "view.Decoration.B8"], "map.blockBefore", wd({widget: V(), block: true}), 3, 3)
  await mapCase("view.cm6.126", ["view.Decoration^widget.B2", "view.Decoration.B8"], "map.blockAfter", wd({widget: V(), block: true, side: 1}), 3, 3)
  await mapCase("view.cm6.126", ["view.WidgetDecorationSpec.inlineOrder.B1", "view.Decoration.B8"], "map.blockInlineOrderAfter", wd({widget: V(), block: true, side: 1, inlineOrder: true}), 3, 3)
  await mapCase("view.cm6.128", ["view.Decoration.B9"], "map.line", ln({}), 3, 3)
  await mapCase("view.cm6.127", ["view.Decoration^replace.B3", "view.Decoration.B8"], "map.replaceNonInc", rp({}), 3, 5)
  await mapCase("view.cm6.127", ["view.Decoration^replace.B3"], "map.replaceInc", rp({inclusive: true}), 3, 5)
  await mapCase("view.cm6.127", ["view.Decoration^replace.B3", "view.Decoration.B8"], "map.replaceBlock", rp({block: true}), 3, 5)
  await mapCase("view.cm6.127", ["view.Decoration^replace.B3", "view.Decoration.B8", "view.ReplaceDecorationSpec.inclusiveStart.B1"], "map.replaceBlockNonIncStart", rp({block: true, inclusiveStart: false}), 3, 5)

  // addRange (internal helper of decoration.ts)
  const arCases: [string, string[], any[]][] = [
    ["first", ["view.addRange.B1"], [[3, 5]]], ["disjoint", ["view.addRange.B1"], [[1, 2], [4, 6]]], ["margin5Outside", ["view.addRange.B1"], [[1, 2, 5], [8, 9, 5]]],
    ["touching", ["view.addRange.B2"], [[1, 2], [2, 6]]], ["overlap", ["view.addRange.B2"], [[1, 5], [3, 4]]], ["overlapLonger", ["view.addRange.B2"], [[1, 5], [3, 8]]],
    ["margin5Within", ["view.addRange.B2"], [[1, 2, 5], [7, 9, 5]]], ["earlierFrom", ["view.addRange.B2"], [[5, 8], [1, 3]]],
    ["earlierFromOverlap", ["view.addRange.B2"], [[5, 8], [1, 6]]], ["point", ["view.addRange.B2"], [[3, 3], [3, 3]]],
  ]
  for (const [name, bs, calls] of arCases)
    await F("view.cm6.122", bs, "addRange." + name, [st("r", op("addRange", {calls}))], {ranges: $("r")})
  // the astral case: the ranges of the astral characters of "\u{1F600}a\u{1D400}\u{1D400}" (0-2, 3-5, 5-7), as the
  // comparators of docview.ts pass changed ranges in document order
  await F("view.cm6.122", ["view.addRange.B1", "view.addRange.B2"], "addRange.astral",
    [st("doc", op("state.create", {doc: "\u{1F600}a\u{1D400}\u{1D400}", extensions: []})), st("len", op("state.docLength", {of: $("doc")})),
     st("r", op("addRange", {calls: [[0, 2], [3, 5], [5, 7]]})), st("r5", op("addRange", {calls: [[0, 2, 5], [3, 5, 5]]}))], {docLength: $("len"), ranges: $("r"), margin5: $("r5")})
  // ===== matchdecorator.ts
  const MD = "view.MatchDecorator"
  const mdSetup = (doc: any, o: {source?: string, flags?: string, boundary?: string, maxLength?: any, extra?: any[], mode?: string, deco?: boolean} = {}) => [
    st("re", re(o.source ?? "\\d+", o.flags ?? "g")),
    ...(o.boundary !== undefined ? [st("bd", re(o.boundary, ""))] : []),
    st("mark", mk({class: "m"})),
    st("m", op("matcher.make", {regexp: $("re"), mode: o.mode ?? "fn", ...(o.deco === false ? {} : {deco: $("mark")}),
      ...(o.boundary !== undefined ? {boundary: $("bd")} : {}), ...(o.maxLength !== undefined ? {maxLength: o.maxLength} : {})})),
    st("p", op("matcher.plugin", {matcher: $("m")})),
    ...mount(doc, [$("p"), ...(o.extra ?? [])])]
  const snapSteps = [st("deco", listOf(decoOf())), st("calls", op("matcher.calls", {matcher: $("m")})), st("updates", op("matcher.updates", {matcher: $("m")})),
    st("doc", op("view.doc", {view: $("v")})), st("vis", op("view.visibleRanges", {view: $("v")})), st("vp", op("view.viewport", {view: $("v")}))]
  const snapOut = {deco: $("deco"), calls: $("calls"), updates: $("updates"), doc: $("doc"), visible: $("vis"), viewport: $("vp")}
  /** createDeco on the setup, then each stage's steps on top of the earlier stages', one fixture per stage. */
  const mdSeq = async (item: string, bs0: string[], name: string, setup: any[], stages: [string, string[], any[], any?][], extra: any = {}) => {
    await F(item, bs0, name + ".create", [...setup, ...snapSteps], snapOut, extra)
    const prior: any[] = []
    for (const [sn, bs, steps, more] of stages) {
      await F(item, bs, name + "." + sn, [...setup, ...prior, st("_calls", op("matcher.calls", {matcher: $("m")})), st("_updates", op("matcher.updates", {matcher: $("m")})),
        ...steps, ...snapSteps, ...(more?.steps ?? [])], {...snapOut, ...(more?.out ?? {})}, extra)
      prior.push(...steps)
    }
  }
  const ins = (from: number, insert: any, to?: number) => dispatch(rec({changes: rec({from, ...(to !== undefined ? {to} : {}), insert})}))
  const createBs = [`${MD}.B1`, `${MD}.createDeco.B1`, "view.iterMatches.B1", "view.matchRanges.B1", `${MD}.constructor.B3`]
  for (const [name, doc, d] of [["basic", "a1 b22\nc333\n\nd4", 0], ["basicAstral", "\u{1D400}1 b22\nc\u{1F600}333\n\nd4", 1]] as [string, string, number][])
    await mdSeq("view.cm6.213", createBs, "md." + name, mdSetup(doc), [
      ["oneLine", [`${MD}.updateDeco.B1`, `${MD}.updateDeco.B3`, `${MD}.updateDeco.B5`, `${MD}.updateDeco.B7`], [ins(4 + d, "5")]],
      ["twoLines", [`${MD}.updateDeco.B3`, `${MD}.updateDeco.B5`, `${MD}.updateDeco.B8`], [ins(2 + d, "7\n8", 9 + d)]],
      ["delete", [`${MD}.updateDeco.B3`, `${MD}.updateDeco.B5`, `${MD}.updateDeco.B7`], [ins(0, "", 1 + d)]],
      ["selection", [`${MD}.updateDeco.B4`], [dispatch(let_({selection: {anchor: 1}}))]],
      ["long", [`${MD}.updateDeco.B2`], [ins(0, op("repeat", {text: "9", count: 1001}))]],
    ])
  for (const [name, doc, extra] of [["astral", "\u{1D400}1\u{1D400}22", []], ["crlf", "a1\r\nb2\rc3", []], ["crlfSep", "a1\r\nb2", [op("ext.lineSeparator", {sep: "\n"})]],
       ["u2028", "a1 b2", []], ["cluster", "é1x́2", []], ["u2028Sep", "a1 b2\nc3", [op("ext.lineSeparator", {sep: " "})]]] as [string, string, any[]][]) {
    const len = name == "crlf" ? 8 : name == "crlfSep" ? 6 : doc.length
    await mdSeq("view.cm6.213", ["view.iterMatches.B2", "view.iterMatches.B1", `${MD}.createDeco.B1`], "md.text." + name, mdSetup(doc, {extra}), [
      ["append", ["view.iterMatches.B2", `${MD}.updateDeco.B7`], [ins(len, "7")]]])
  }
  await mdSeq("view.cm6.214", [`${MD}.createDeco.B1`], "md.boundary", mdSetup("ab12cd 34ef 56", {boundary: "\\s"}), [
    ["insertInside", [`${MD}.updateDeco.B6`], [ins(9, "0")]], ["noBoundaryBefore", [`${MD}.updateDeco.B6`], [ins(1, "9")]]])
  await mdSeq("view.cm6.214", [`${MD}.createDeco.B1`], "md.boundaryAstral", mdSetup("a\u{1F600}12cd 34ef 56", {boundary: "\\s"}), [
    ["insertInside", [`${MD}.updateDeco.B6`], [ins(10, "0")]], ["noBoundaryBefore", [`${MD}.updateDeco.B6`], [ins(3, "9")]]])
  await mdSeq("view.cm6.214", [`${MD}.createDeco.B1`], "md.boundaryViolated", mdSetup("aa bb aa", {source: "a+ b", boundary: "\\s"}), [
    ["insert", [`${MD}.updateDeco.B10`], [ins(4, "x")]]])
  await mdSeq("view.cm6.214", [`${MD}.createDeco.B1`], "md.boundaryViolatedAstral", mdSetup("\u{1F600}aa bb aa", {source: "a+ b", boundary: "\\s"}), [
    ["insert", [`${MD}.updateDeco.B10`], [ins(6, "x")]]])
  // a 600-line document in a 400px editor: the viewport, a scroll, a change before the viewport (Q11)
  const tallTheme = op("ext.theme", {spec: {"&": {height: "400px"}, ".cm-scroller": {overflow: "auto"}}})
  for (const [name, line] of [["tall", (i: number) => "line " + i], ["tallAstral", (i: number) => "line \u{1F600} " + i]] as [string, (i: number) => string][]) {
    const lines = Array.from({length: 600}, (_, i) => line(i)), doc = lines.join("\n")
    const at = lines.slice(0, 300).join("\n").length + 1
    const texts = {steps: [st("texts", op("map", {over: op("slice", {of: $("deco"), start: 0, end: 3}), as: "r",
      do: op("view.slice", {view: $("v"), from: op("item", {of: $("r"), index: 0}), to: op("item", {of: $("r"), index: 1})})}))], out: {texts: $("texts")}}
    await mdSeq("view.cm6.214", [`${MD}.createDeco.B1`, "view.matchRanges.B1"], "md." + name, mdSetup(doc, {extra: [tallTheme]}), [
      ["scroll", [`${MD}.updateDeco.B2`], [dispatch(rec({effects: op("effect.scrollIntoView", {pos: at, y: "start"})})), op("clock.advance", {ms: 100})]],
      ["changeBefore", [`${MD}.updateDeco.B1`, `${MD}.updateDeco.B4`], [ins(0, "XYZ")], texts],
      ["changeBeforeNewline", [`${MD}.updateDeco.B2`], [ins(0, "new\n")], texts],
    ])
  }
  // visible ranges split by a replaced range of 20 or more characters (viewstate.ts:566-569)
  const digits = "1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5"
  for (const [name, line, f, t, ml, more] of [["split", digits, 10, 32, 3, "\nx 1 2"], ["splitAstral", "\u{1F600} " + digits.slice(2), 11, 33, 3, "\nx \u{1D400}1 2"],
       ["splitDefault", digits, 10, 32, undefined, ""], ["splitMaxLengthNull", digits, 10, 32, null, ""], ["splitMaxLength0", digits, 10, 32, 0, ""]] as any[]) {
    const fold = op("ext.decorations", {set: op("decoration.set", {of: op("deco.range", {deco: rp({}), from: f, to: t})})})
    await mdSeq("view.cm6.213", ["view.matchRanges.B2", "view.iterMatches.B1", `${MD}.createDeco.B1`, ...(ml === undefined || ml === null ? [`${MD}.constructor.B6`] : [])],
      "md." + name, mdSetup(line + more, {source: "\\d", maxLength: ml, extra: [fold]}), [
        ["insertAtStart", [`${MD}.updateDeco.B2`], [ins(0, "9")]]])
  }
  // $ at the end of a piece cut inside a line
  await mdSeq("view.cm6.213", ["view.iterMatches.B1", "view.matchRanges.B2"], "md.anchorPiece",
    mdSetup("ab  cd" + "x".repeat(20) + "  ef  ", {source: "\\s+$", maxLength: 0,
      extra: [op("ext.decorations", {set: op("decoration.set", {of: op("deco.range", {deco: rp({}), from: 4, to: 26})})})]}), [
      ["insertAtEnd", [`${MD}.updateDeco.B7`], [ins(31, " ")]]])
  await mdSeq("view.cm6.213", ["view.iterMatches.B1", "view.matchRanges.B2"], "md.anchorPieceAstral",
    mdSetup("ab  c\u{1F600}" + "x".repeat(20) + "  ef  ", {source: "\\s+$", maxLength: 0,
      extra: [op("ext.decorations", {set: op("decoration.set", {of: op("deco.range", {deco: rp({}), from: 4, to: 27})})})]}), [
      ["insertAtEnd", [`${MD}.updateDeco.B7`], [ins(32, " ")]]])
  // constructor
  await F("view.cm6.212", [`${MD}.constructor.B1`], "md.ctor.noG",
    [st("re", re("a", "")), st("r", cap(op("matcher.make", {regexp: $("re"), mode: "deco", deco: mk({class: "m"})})))], {result: $("r")})
  await F("view.cm6.212", [`${MD}.constructor.B5`], "md.ctor.noDeco",
    [st("re", re("a", "g")), st("r", cap(op("matcher.make", {regexp: $("re"), mode: "none"})))], {result: $("r")})
  await F("view.cm6.212", [`${MD}.constructor.B5`, `${MD}.constructor.B1`], "md.ctor.noGNoDeco",
    [st("re", re("a", "")), st("r", cap(op("matcher.make", {regexp: $("re"), mode: "none"})))], {result: $("r")})
  await mdSeq("view.cm6.212", [`${MD}.constructor.B3`], "md.ctor.nullFn", mdSetup("a1a\u{1F600}a", {source: "a", deco: false}), [])
  await mdSeq("view.cm6.212", [`${MD}.constructor.B4`, `${MD}.createDeco.B1`], "md.ctor.decoration", mdSetup("a1a\u{1F600}a", {source: "a", mode: "deco"}), [
    ["insert", [`${MD}.constructor.B4`, `${MD}.updateDeco.B7`], [ins(1, "a")]]])
  await mdSeq("view.cm6.212", [`${MD}.constructor.B2`, `${MD}.createDeco.B1`], "md.ctor.decorate", [st("re", re("b", "g")), st("mark", mk({class: "m"})),
      st("m", op("matcher.make", {regexp: $("re"), mode: "decorate", deco: $("mark"), adds: [["from", 0, "to", 0], ["to", 0, "to", 1]]})),
      st("p", op("matcher.plugin", {matcher: $("m")})), ...mount("abc\u{1F600}b", [$("p")])], [
    ["insert", [`${MD}.constructor.B2`, `${MD}.updateDeco.B7`, `${MD}.updateDeco.B9`], [ins(0, "b")]]])
  // decorate adding empty or unordered ranges: createDeco (RangeSetBuilder) and updateDeco (Decoration.range, RangeSet.update)
  for (const [name, adds] of [["empty", [["from", 0, "from", 0]]], ["unordered", [["to", 0, "to", 1], ["from", 0, "to", 0]]]] as [string, any][]) {
    const make = [st("re", re("b", "g")), st("mark", mk({class: "e"})), st("m", op("matcher.make", {regexp: $("re"), mode: "decorate", deco: $("mark"), adds}))]
    await F("view.cm6.213", [`${MD}.createDeco.B2`], "md.decorate." + name + ".create",
      [...make, ...mount("abc\u{1F600}b", []), st("r", cap(listOf(op("matcher.createDeco", {matcher: $("m"), view: $("v")})))), st("calls", op("matcher.calls", {matcher: $("m")}))],
      {result: $("r"), calls: $("calls")})
    for (const [sn, start] of [["fromEmpty", op("decoration.none")], ["fromNonEmpty", op("decoration.set", {of: op("deco.range", {deco: mk({class: "o"}), from: 3, to: 4})})]] as [string, any][])
      await F("view.cm6.214", [`${MD}.updateDeco.B9`], "md.decorate." + name + ".update." + sn,
        [...make, st("start", start), st("p", op("matcher.plugin", {matcher: $("m"), start: $("start")})), ...mount("ax\u{1F600}x", [$("p")]),
         ins(1, "b", 2), st("updates", op("matcher.updates", {matcher: $("m")})), st("calls", op("matcher.calls", {matcher: $("m")}))],
        {updates: $("updates"), calls: $("calls")})
  }
  // the regexp object is kept by reference: its lastIndex after createDeco and after a one-line update
  await F("view.cm6.212", [`${MD}.constructor.B1`], "md.lastIndex",
    [...mdSetup("1a2\u{1F600}b3", {source: "\\d"}), st("after", op("matcher.lastIndex", {matcher: $("m")})), ins(1, "c", 2),
     st("afterUpdate", op("matcher.lastIndex", {matcher: $("m")})), st("deco", listOf(decoOf()))], {afterCreate: $("after"), afterUpdate: $("afterUpdate"), deco: $("deco")})
  // seeded: random documents and edits
  const POOL = ["a", "b", " ", " ", "1", "2", "3", "45", "\u{1F600}", "\u{1D400}", "é", "é", "\r\n", "\n", "\r", " ", "中", "\t", "א"]
  const randText = (n: number) => { let s = ""; while (s.length < n) s += R.pick(POOL); return s }
  const norm = (s: string) => s.replace(/\r\n?|\n/g, "\n")
  const cuts = (s: string) => { const r = [0]; let i = 0; for (const c of s) { i += c.length; r.push(i) } return r }
  for (let c = 0; c < 12; c++) {
    let doc = norm(randText(R.int(40)))
    const doc0 = doc
    const boundary = R.chance(0.5) ? "\\s" : undefined
    const stages: [string, string[], any[]][] = []
    for (let e = 0; e < 4; e++) {
      const cs = cuts(doc), a = R.pick(cs), b = R.chance(0.5) ? a : R.pick(cs.filter(x => x >= a)), text = R.chance(0.3) ? "" : randText(1 + R.int(6))
      stages.push([`edit${e}`, [`${MD}.updateDeco.B3`, `${MD}.updateDeco.B5`, ...(boundary ? [`${MD}.updateDeco.B6`] : [])], [ins(a, text, b)]])
      doc = doc.slice(0, a) + norm(text) + doc.slice(b)
    }
    await mdSeq("view.cm6.214", [`${MD}.createDeco.B1`, "view.iterMatches.B1"], `md.random${c}`, mdSetup(doc0, {boundary}), stages, {seed: SEED})
  }
  // ===== special-chars.ts
  const SC = "view.specialCharPlugin"
  const scMount = (doc: any, config: any, extra: any[] = [], name = "e") => [
    st(name, config === undefined ? op("ext.specialChars") : op("ext.specialChars", {config})), st("p", op("ext.plugin", {of: $(name)})),
    ...mount(doc, [$(name), ...extra])]
  const scSnap = [st("set", decoOf()), st("deco", listOf($("set"))), st("vals", scValues($("set")))]
  const scOut = {deco: $("deco"), values: $("vals")}
  const scDoms = st("doms", op("map", {over: op("set.values", {of: $("set")}), as: "x", do: op("widget.toDOM", {of: op("deco.widget", {of: $("x")}), view: $("v")})}))
  const scDrawn = (sel: string) => st("drawn", op("view.query", {view: $("v"), selector: sel}))
  const decorator = st("dec", op("plugin.decorator", {view: $("v"), plugin: $("p")}))
  await F("view.cm6.187", ["view.highlightSpecialChars.B1"], "sc.shared",
    [st("e1", op("ext.specialChars")), st("e2", op("ext.specialChars", {config: let_({render: null})})),
     st("same", op("same", {a: op("ext.plugin", {of: $("e1")}), b: op("ext.plugin", {of: $("e2")})})),
     st("isArray", op("ext.isArray", {of: $("e1")})), st("len", op("ext.length", {of: $("e1")}))], {samePlugin: $("same"), isArray: $("isArray"), length: $("len")})
  const specials = "a\u0000b​c­d e﻿f\u0007g\th‌i‍j\u007fk\u0085l؜m‮n￼o\u{1F600}p\u0010q\u001b\u0008\u000b‪‫‬‭⁦⁧⁨⁩￹￺￻‎‏ \u0001\u001f\u0080\u009f"
  await F("view.cm6.304", ["view.SpecialCharConfig.specialChars.B2", `${SC}.B1`, `${SC}.B2`, "view.specialCharConfig.combine.B2", "view.special-chars.placeholder.B1",
       "view.SpecialCharWidget.toDOM.B1", "view.SpecialCharWidget.toDOM.B2"], "sc.default",
    [...scMount(specials, undefined), ...scSnap, decorator, scDoms, scDrawn(".cm-specialChar")],
    {...scOut, decorator: $("dec"), doms: $("doms"), drawn: $("drawn")})
  await F("view.cm6.187", [`${SC}.B2`], "sc.cache",
    [...scMount("\u0000x\u0000\u{1F600}\u0000", undefined), st("vals1", op("set.values", {of: decoOf()})), ...mount("\u0000", [$("e")], "v2"),
     st("vals2", op("set.values", {of: decoOf("p", "v2")})), st("deco", listOf(decoOf())),
     st("withinView", op("allSame", {of: $("vals1")})), st("acrossViews", op("same", {a: op("item", {of: $("vals1"), index: 0}), b: op("item", {of: $("vals2"), index: 0})}))],
    {deco: $("deco"), withinView: $("withinView"), acrossViews: $("acrossViews")})
  await F("view.cm6.187", ["view.SpecialCharWidget.eq.B1"], "sc.eq",
    [...scMount("\u0000\u0001", undefined), ...mount("\u0000", [$("e")], "v2"),
     st("a", op("deco.widget", {of: op("item", {of: op("set.values", {of: decoOf()}), index: 0})})),
     st("b", op("deco.widget", {of: op("item", {of: op("set.values", {of: decoOf()}), index: 1})})),
     st("c", op("deco.widget", {of: op("item", {of: op("set.values", {of: decoOf("p", "v2")}), index: 0})})),
     st("r", lst([op("widget.call", {of: $("a"), method: "eq", other: $("c")}), op("widget.call", {of: $("a"), method: "eq", other: $("b")}),
       op("widget.compare", {a: $("a"), b: $("c")}), op("same", {a: $("a"), b: $("c")}), op("widget.call", {of: $("a"), method: "ignoreEvent"})]))],
    {results: $("r")})
  for (const [name, doc, at, text] of [["update", specials.slice(0, 12), 1, "\u0001\u0002"], ["updateAstral", "\u{1F600}\u0000x​", 2, "\u0001\u{1D400}\u0002"]] as [string, string, number, string][])
    await F("view.cm6.187", [`${SC}.B4`, `${SC}.B6`], "sc." + name,
      [...scMount(doc, undefined), ...scSnap, st("before", let_($("deco"))), dispatch(rec({changes: rec({from: at, insert: text})})), ...scSnap],
      {before: $("before"), ...scOut})
  await F("view.cm6.303", ["view.SpecialCharConfig.render.B1", "view.SpecialCharWidget.toDOM.B1"], "sc.render",
    [st("r", op("fn.render", {tag: "b"})), ...scMount("x\u0000\u001b\u{1F600}\u0085", rec({render: $("r")}), [op("ext.phrases", {phrases: {"Control character": "Steuerzeichen"}})]),
     st("drawCalls", op("fn.calls", {of: $("r")})), ...scSnap, scDoms, st("allCalls", op("fn.calls", {of: $("r")})), scDrawn("b")],
    {drawCalls: $("drawCalls"), allCalls: $("allCalls"), doms: $("doms"), drawn: $("drawn"), ...scOut})
  await F("view.cm6.303", ["view.SpecialCharConfig.render.B1", "view.SpecialCharWidget.toDOM.B2"], "sc.renderNull",
    [st("r", op("fn.render", {returnNull: true})), ...scMount("\u0000\u{1F600}", rec({render: $("r")})), ...scSnap, scDoms, scDrawn(".cm-specialChar"), st("calls", op("fn.calls", {of: $("r")}))],
    {doms: $("doms"), drawn: $("drawn"), calls: $("calls"), ...scOut})
  // tabs reach the TabWidget branch through a client regexp (view.specialCharPlugin.B3)
  for (const [name, doc, size, add] of [["addTab", "\tx\u0000\n ab\tc", 4, "\\t|x"], ["addTabAstral", "\u{1F600}\tx\n\u{1D400}ab\tc", 4, "\\t"], ["addTab8", "\tx\n abc\td", 8, "\\t"]] as [string, string, number, string][])
    await F("view.cm6.305", ["view.SpecialCharConfig.addSpecialChars.B1", `${SC}.B3`], "sc." + name,
      [st("add", re(add, "")), ...scMount(doc, rec({addSpecialChars: $("add")}), [op("ext.tabSize", {size})]), ...scSnap, decorator, scDoms,
       st("cw", op("view.charWidth", {view: $("v")}))], {...scOut, decorator: $("dec"), doms: $("doms"), charWidth: $("cw")})
  for (const [name, doc] of [["tabWidth", "\tx"], ["tabWidthAstral", "\u{1F600}\tx"]] as [string, string][]) {
    const t = doc.indexOf("\t")
    await F("view.cm6.187", [`${SC}.B3`, `${SC}.B6`], "sc." + name,
      [st("add", re("\\t", "")), ...scMount(doc, rec({addSpecialChars: $("add")}), [op("ext.tabSize", {size: 4})]), ...scSnap, st("built", let_($("vals"))),
       st("cw0", op("view.charWidth", {view: $("v")})), dispatch(rec({changes: rec({from: 0, insert: "z"})})), ...scSnap, st("afterInsert", let_($("vals"))), st("afterDeco", let_($("deco"))),
       dispatch(rec({changes: rec({from: t + 1, to: t + 2, insert: "\t"})})), ...scSnap, st("cw1", op("view.charWidth", {view: $("v")}))],
      {built: $("built"), charWidthAtBuild: $("cw0"), afterInsertBefore: $("afterInsert"), afterInsertDeco: $("afterDeco"), rematched: $("vals"), rematchedDeco: $("deco"), charWidth: $("cw1")})
  }
  await F("view.cm6.305", ["view.SpecialCharConfig.addSpecialChars.B1"], "sc.addAstral",
    [st("add", re("\\u{1F600}", "u")), ...scMount("a\u{1F600}b\u{1F600}", rec({addSpecialChars: $("add")})), ...scSnap, scDoms], {...scOut, doms: $("doms")})
  await F("view.cm6.305", ["view.SpecialCharConfig.addSpecialChars.B1", `${SC}.B2`], "sc.addMultiCodePoint",
    [st("add", re("ab", "")), ...scMount("xaby\u0000ab", rec({addSpecialChars: $("add")})), ...scSnap, scDoms, scDrawn(".cm-specialChar")], {...scOut, doms: $("doms"), drawn: $("drawn")})
  for (const [name, doc, sep] of [["lineSepLF", "a\r\nb\rc d\u0085e", "\n"], ["defaultSep", "a\r\nb\rc d\u{1F600}\u0000", undefined],
       ["lineSepCRLF", "a\nb\r\nc\rd\u{1F600}", "\r\n"]] as [string, string, string | undefined][])
    await F("view.cm6.187", [`${SC}.B7`, "view.special-chars.placeholder.B1", "view.SpecialCharWidget.toDOM.B1"], "sc." + name,
      [...scMount(doc, undefined, sep === undefined ? [] : [op("ext.lineSeparator", {sep})]), ...scSnap, scDoms, st("info", op("view.docInfo", {view: $("v")}))],
      {...scOut, doms: $("doms"), docInfo: $("info")})
  await F("view.cm6.304", ["view.SpecialCharConfig.specialChars.B1", "view.MatchDecorator.constructor.B1"], "sc.noG",
    [st("log", lst([])), st("sc", re("\\u0000", "")), ...scMount("a\u0000\u{1F600}", rec({specialChars: $("sc")}), [op("ext.exceptionSink", {log: $("log")})]),
     st("has", op("view.plugin", {view: $("v"), plugin: $("p")})), st("set", decoOf())], {hasInstance: $("has"), decorations: $("set"), log: $("log")})
  await F("view.cm6.304", ["view.SpecialCharConfig.specialChars.B1"], "sc.asGiven",
    [st("sc", re("\\u0001", "g")), ...scMount("\u0001a\u{1F600}\u0001\u0000", rec({specialChars: $("sc")})), ...scSnap, decorator], {...scOut, decorator: $("dec")})
  await F("view.cm6.304", ["view.SpecialCharConfig.specialChars.B1"], "sc.astralNoU",
    [st("sc", re("\\uD83D\\uDE00", "g")), ...scMount("x\u{1F600}y", rec({specialChars: $("sc")})), ...scSnap, scDrawn(".cm-specialChar")], {...scOut, drawn: $("drawn")})
  await F("view.cm6.305", ["view.SpecialCharConfig.addSpecialChars.B1"], "sc.rebuilt",
    [st("sc", re("\\u0000", "i")), st("add", re("q", "")), ...scMount("a\u0000q\u{1F600}Q", rec({specialChars: $("sc"), addSpecialChars: $("add")})), ...scSnap, decorator],
    {...scOut, decorator: $("dec")})
  const conf = (o: any) => op("ext.specialChars", {config: rec(o)})
  await F("view.cm6.187", ["view.specialCharConfig.combine.B1"], "sc.conflictSpecialChars",
    [st("r", cap(op("state.docLength", {of: op("state.create", {doc: "\u{1F600}", extensions: [conf({specialChars: re("a", "g")}), conf({specialChars: re("b", "g")})]})})))], {result: $("r")})
  await F("view.cm6.187", ["view.specialCharConfig.combine.B1"], "sc.sameRegexpTwice",
    [st("same", re("a", "g")), st("r", cap(op("state.docLength", {of: op("state.create", {doc: "\u{1F600}", extensions: [conf({specialChars: $("same")}), conf({specialChars: $("same")})]})})))],
    {result: $("r")})
  await F("view.cm6.187", ["view.specialCharConfig.combine.B1"], "sc.conflictRender",
    [st("r", cap(op("state.docLength", {of: op("state.create", {doc: "\u{1F600}", extensions: [conf({render: op("fn.render", {returnNull: true})}), conf({render: op("fn.render", {returnNull: true})})]})})))],
    {result: $("r")})
  await F("view.cm6.187", ["view.specialCharConfig.combine.B1"], "sc.nullThenValue",
    [st("r", cap(op("state.docLength", {of: op("state.create", {doc: "\u{1F600}", extensions: [conf({addSpecialChars: null}), conf({addSpecialChars: re("q", "")})]})})))], {result: $("r")})
  await F("view.cm6.305", ["view.SpecialCharConfig.addSpecialChars.B1"], "sc.invalidU",
    [st("r", cap(op("state.docLength", {of: op("state.create", {doc: "\u{1F600}", extensions: [conf({specialChars: re("\\-", "g"), addSpecialChars: re("q", "")})]})})))], {result: $("r")})
  await F("view.cm6.187", ["view.specialCharConfig.combine.B1"], "sc.merged",
    [st("r", op("fn.render", {tag: "i"})), st("add", re("q", "")), st("a", conf({render: $("r")})), st("b", conf({addSpecialChars: $("add")})),
     st("p", op("ext.plugin", {of: $("a")})), ...mount("q\u0000\u{1F600}q", [$("a"), $("b")]), ...scSnap, decorator, scDrawn("i"), st("calls", op("fn.calls", {of: $("r")}))],
    {...scOut, decorator: $("dec"), drawn: $("drawn"), calls: $("calls")})
  await F("view.cm6.187", [`${SC}.B5`], "sc.reconfigure",
    [st("comp", op("compartment.make")), st("r1", op("fn.render", {tag: "i"})), st("r2", op("fn.render", {tag: "u"})),
     st("p", op("ext.plugin", {of: op("ext.specialChars")})),
     ...mount("\u0000\u{1F600}", [op("compartment.of", {comp: $("comp"), ext: conf({render: $("r1")})})]),
     st("w1", op("item", {of: op("set.values", {of: decoOf()}), index: 0})),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: conf({render: $("r2")})})})),
     st("w2", op("item", {of: op("set.values", {of: decoOf()}), index: 0})),
     st("sameDeco", op("same", {a: $("w1"), b: $("w2")})), st("oldRender", op("same", {a: op("widget.internal", {of: op("deco.widget", {of: $("w2")}), name: "render"}), b: $("r1")})),
     dispatch(rec({changes: rec({from: 3, insert: "\u0001"})})), ...scSnap,
     st("w3", op("item", {of: op("set.values", {of: $("set")}), index: 1})),
     st("newRender", op("same", {a: op("widget.internal", {of: op("deco.widget", {of: $("w3")}), name: "render"}), b: $("r2")})),
     st("drawnI", op("view.query", {view: $("v"), selector: "i"})), st("drawnU", op("view.query", {view: $("v"), selector: "u"}))],
    {sameDeco: $("sameDeco"), oldRenderKept: $("oldRender"), newCodeNewRender: $("newRender"), drawnI: $("drawnI"), drawnU: $("drawnU"), ...scOut})
  // seeded: random documents of special characters, tabs and text, with random edits
  const SPOOL = ["a", " ", "\u0000", "\u0007", "\u001b", "​", "­", " ", "﻿", "\u{1F600}", "\u{1D400}", "\t", "é", "‮", "\u0085", "x", "\r\n", "中"]
  for (let c = 0; c < 6; c++) {
    let s = ""; const n = R.int(24); while (s.length < n) s += R.pick(SPOOL)
    const doc0 = norm(s), steps: any[] = [], outs: any = {}
    let doc = doc0
    for (let e = 0; e < 3; e++) {
      const cs = cuts(doc), a = R.pick(cs), b = R.chance(0.5) ? a : R.pick(cs.filter(x => x >= a))
      let t = ""; const k = R.int(4); while (t.length < k) t += R.pick(SPOOL)
      steps.push(dispatch(rec({changes: rec({from: a, to: b, insert: t})}))); steps.push(st(`d${e}`, listOf(decoOf()))); steps.push(st(`c${e}`, scValues(decoOf())))
      outs[`deco${e}`] = $(`d${e}`); outs[`values${e}`] = $(`c${e}`)
      doc = doc.slice(0, a) + norm(t) + doc.slice(b)
    }
    await F("view.cm6.187", [`${SC}.B1`, `${SC}.B2`, `${SC}.B6`, "view.SpecialCharConfig.specialChars.B2"], `sc.random${c}`,
      [...scMount(doc0, undefined), ...scSnap, ...steps], {...scOut, ...outs}, {seed: SEED})
  }

  // ===== highlight-space.ts
  const wsDoc = "a  b\tc \n\t \n\n  x \n y  \n z﻿\n　"
  const wsSetup = (doc: string, exts: string[]) => [st("ws", op("ext.whitespace")), st("tr", op("ext.trailingWhitespace")), ...mount(doc, exts.map(x => $(x)))]
  const wsSnap = (k: string) => [st(k + "Deco", listOf(decoOf(k))), st(k + "Cls", classes(decoOf(k)))]
  await F("view.cm6.270", ["view.highlightWhitespace.B1", "view.highlightTrailingWhitespace.B1"], "ws.shared",
    [st("ws", op("same", {a: op("ext.whitespace"), b: op("ext.whitespace")})), st("tr", op("same", {a: op("ext.trailingWhitespace"), b: op("ext.trailingWhitespace")}))],
    {ws: $("ws"), tr: $("tr")})
  for (const [name, doc, at, at2] of [["ws", wsDoc, 2, 7], ["wsAstral", "\u{1F600}  b\tc \n\t \u{1D400} \n  \r\n y \u{1F600} \n z﻿\n　", 3, 8]] as [string, string, number, number][]) {
    await F("view.cm6.270", ["view.highlightWhitespace.B1", "view.highlightWhitespace.B2"], name + ".whitespace", [...wsSetup(doc, ["ws"]), ...wsSnap("ws")], {deco: $("wsDeco"), classes: $("wsCls")})
    await F("view.cm6.271", ["view.highlightTrailingWhitespace.B1"], name + ".trailing", [...wsSetup(doc, ["tr"]), ...wsSnap("tr")], {deco: $("trDeco"), classes: $("trCls")})
    await F("view.cm6.270", ["view.highlightWhitespace.B3"], name + ".whitespaceUpdate",
      [...wsSetup(doc, ["ws", "tr"]), dispatch(rec({changes: rec({from: at, insert: " "})})), ...wsSnap("ws")], {deco: $("wsDeco"), classes: $("wsCls")})
    await F("view.cm6.271", ["view.highlightTrailingWhitespace.B1"], name + ".trailingUpdate",
      [...wsSetup(doc, ["tr", "ws"]), dispatch(rec({changes: rec({from: at2, insert: "x"})})), ...wsSnap("tr")], {deco: $("trDeco"), classes: $("trCls")})
  }
  await F("view.cm6.271", ["view.highlightTrailingWhitespace.B1", "view.highlightWhitespace.B2"], "ws.crlf",
    [...wsSetup("a \r\nb\t\r\n\u{1F600} \r", ["tr", "ws"]), ...wsSnap("tr"), ...wsSnap("ws")], {tr: $("trDeco"), ws: $("wsDeco"), wsClasses: $("wsCls")})
  await F("view.cm6.271", ["view.highlightTrailingWhitespace.B2"], "ws.trailingLongLine",
    [st("tr", op("ext.trailingWhitespace")), st("line", op("repeat", {text: "ab ", count: 10000})),
     st("v", op("view.mount", {doc: op("concat", {of: [$("line"), "\n\u{1F600}nd  "]}), extensions: [$("tr")]})), op("clock.advance", {ms: 100}),
     st("vis", op("view.visibleRanges", {view: $("v")})), st("vp", op("view.viewport", {view: $("v")})), st("deco", listOf(decoOf("tr")))],
    {visible: $("vis"), viewport: $("vp"), deco: $("deco")})
  await F("view.cm6.270", ["view.highlightWhitespace.B3"], "ws.whitespaceLongLine",
    [st("ws", op("ext.whitespace")), st("v", op("view.mount", {doc: op("concat", {of: ["\u{1F600}", op("repeat", {text: "ab ", count: 10000})]}), extensions: [$("ws")]})),
     op("clock.advance", {ms: 100}), st("vis", op("view.visibleRanges", {view: $("v")})), st("deco", listOf(decoOf("ws"))), st("n", op("count", {of: $("deco")}))],
    {visible: $("vis"), count: $("n"), deco: $("deco")})
  const WPOOL = [" ", " ", "  ", "\t", "a", "b", "\n", "\u{1F600}", "　", " ", " ", "é", "\r\n"]
  for (let c = 0; c < 6; c++) {
    let s = ""; const n = R.int(30); while (s.length < n) s += R.pick(WPOOL)
    const doc0 = norm(s), steps: any[] = [], outs: any = {}
    let doc = doc0
    for (let e = 0; e < 3; e++) {
      const cs = cuts(doc), a = R.pick(cs), b = R.chance(0.5) ? a : R.pick(cs.filter(x => x >= a))
      let t = ""; const k = R.int(4); while (t.length < k) t += R.pick(WPOOL)
      steps.push(dispatch(rec({changes: rec({from: a, to: b, insert: t})}))); steps.push(...wsSnap("ws").map((x: any) => ({...x, as: x.as + e}))); steps.push(...wsSnap("tr").map((x: any) => ({...x, as: x.as + e})))
      Object.assign(outs, {[`ws${e}`]: $(`wsDeco${e}`), [`tr${e}`]: $(`trDeco${e}`)})
      doc = doc.slice(0, a) + norm(t) + doc.slice(b)
    }
    await F("view.cm6.270", ["view.highlightWhitespace.B2", "view.highlightWhitespace.B3", "view.highlightTrailingWhitespace.B1"], `ws.random${c}`,
      [...wsSetup(doc0, ["ws", "tr"]), ...wsSnap("ws"), ...wsSnap("tr"), ...steps], {ws: $("wsDeco"), tr: $("trDeco"), ...outs}, {seed: SEED})
  }

  // ===== active-line.ts
  const alSetup = (doc: string, extra: any[] = []) => [st("p", op("ext.activeLine")), st("same", op("same", {a: $("p"), b: op("ext.activeLine")})), ...mount(doc, [$("p"), ...extra])]
  const alSnap = (k: string) => st(k, listOf(decoOf()))
  await F("view.cm6.189", ["view.highlightActiveLine.B1", "view.highlightActiveLine.B2"], "al.init",
    [...alSetup("one\ntwo\nthree\nfour"), alSnap("d"), st("cls", classes(decoOf()))], {sameExtension: $("same"), deco: $("d"), classes: $("cls")})
  for (const [name, doc, ranges] of [["multi", "one\ntwo\nthree\nfour", [[1, 1], [2, 3], [9, 9], [14, 5]]], ["multiAstral", "o\u{1F600}e\ntwo\nthree\nfour", [[1, 1], [3, 4], [10, 10], [15, 6]]]] as [string, string, number[][]][])
    await F("view.cm6.189", ["view.highlightActiveLine.B2"], "al." + name,
      [...alSetup(doc, [op("ext.multipleSelections")]), dispatch(rec({selection: op("selection.create", {ranges})})), st("sel", op("view.selection", {view: $("v")})), alSnap("d")],
      {selection: $("sel"), deco: $("d")})
  for (const [name, doc, f, t, cur] of [["folded", "one\ntwo\nthree\nfour", 2, 10, 12], ["foldedAstral", "o\u{1F600}e\ntwo\nthree\nfour", 3, 11, 13]] as [string, string, number, number, number][]) {
    const fold = op("ext.decorations", {set: op("decoration.set", {of: op("deco.range", {deco: rp({}), from: f, to: t})})})
    await F("view.cm6.189", ["view.highlightActiveLine.B2", "view.highlightActiveLine.B3"], "al." + name,
      [st("comp", op("compartment.make")), ...alSetup(doc, [op("compartment.of", {comp: $("comp"), ext: lst([])})]),
       dispatch(rec({selection: let_({anchor: cur})})), st("set0", decoOf()), alSnap("before"), st("block0", op("view.lineBlockFrom", {view: $("v"), pos: cur})),
       dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: fold})})), alSnap("afterDecoChange"),
       st("sameSet", op("same", {a: decoOf(), b: $("set0")})), st("block1", op("view.lineBlockFrom", {view: $("v"), pos: cur})),
       dispatch(rec({selection: let_({anchor: cur})})), alSnap("afterSameSelection"), st("sameSet2", op("same", {a: decoOf(), b: $("set0")})),
       dispatch(rec({changes: rec({from: 0, insert: "x"})})), alSnap("afterDocChange")],
      {before: $("before"), blockBefore: $("block0"), afterDecoChange: $("afterDecoChange"), sameSetAfterDecoChange: $("sameSet"), blockAfter: $("block1"),
       afterSameSelection: $("afterSameSelection"), sameSetAfterSelection: $("sameSet2"), afterDocChange: $("afterDocChange")})
  }
  await F("view.cm6.189", ["view.highlightActiveLine.B2"], "al.empty", [...alSetup(""), alSnap("d")], {deco: $("d")})
  for (const [name, doc, sep, cur] of [["text", "a\n\u{1D400}b\r\nc", undefined, 6], ["textLoneCR", "a\r\u{1D400}b c\rd", undefined, 7], ["textSepU2028", "a\n\u{1D400}b c", " ", 7],
       ["textCluster", "é\u{1F600}\néx", undefined, 7]] as [string, string, string | undefined, number][])
    await F("view.cm6.189", ["view.highlightActiveLine.B2"], "al." + name,
      [...alSetup(doc, sep ? [op("ext.lineSeparator", {sep})] : []), dispatch(rec({selection: let_({anchor: cur})})), st("info", op("view.docInfo", {view: $("v")})), alSnap("d")],
      {docInfo: $("info"), deco: $("d")})

  // ===== placeholder.ts
  const PH = "view.placeholder"
  await F("view.cm6.190", [`${PH}.B1`], "ph.shape",
    [st("a", op("ext.placeholder", {content: "Type here"})), st("b", op("ext.placeholder", {content: "Type here"})), st("el", op("dom.element", {tag: "em", text: "hint"})),
     st("c", op("ext.placeholder", {content: $("el")})), st("f", op("ext.placeholder", {content: op("fn.content", {tag: "strong", text: "fn"})})),
     st("r", lst([op("ext.isArray", {of: $("a")}), op("same", {a: op("ext.plugin", {of: $("a")}), b: op("ext.plugin", {of: $("b")})}), op("ext.isArray", {of: $("c")}), op("ext.isArray", {of: $("f")})]))],
    {results: $("r")})
  for (const [name, content] of [["text", "Type here"], ["astral", "\u{1F600} here"]] as [string, string][]) {
    await F("view.cm6.190", [`${PH}.B1`, `${PH}.B2`, "view.Placeholder.toDOM.B1"], "ph." + name,
      [st("e", op("ext.placeholder", {content})), st("p", op("ext.plugin", {of: $("e")})), ...mount("", [$("e")]),
       st("set0", decoOf()), st("deco", listOf($("set0"))), st("w", op("deco.widget", {of: op("item", {of: op("set.values", {of: $("set0")}), index: 0})})),
       st("aria", op("view.contentAttr", {view: $("v"), name: "aria-placeholder"})), st("dom", op("widget.toDOM", {of: $("w"), view: $("v")})),
       st("drawn", op("view.query", {view: $("v"), selector: ".cm-placeholder"})),
       st("w2", lst([op("widget.call", {of: $("w"), method: "eq", other: $("w")}), op("widget.call", {of: $("w"), method: "ignoreEvent"}), op("widget.get", {of: $("w"), name: "estimatedHeight"})])),
       dispatch(rec({changes: rec({from: 0, insert: "\u{1D400}"})})), st("typed", listOf(decoOf())), st("isNone", op("same", {a: decoOf(), b: op("decoration.none")})),
       st("drawnTyped", op("view.query", {view: $("v"), selector: ".cm-placeholder"})), st("ariaTyped", op("view.contentAttr", {view: $("v"), name: "aria-placeholder"})),
       dispatch(rec({changes: rec({from: 0, to: 2})})), st("back", op("same", {a: decoOf(), b: $("set0")})), st("drawnBack", op("view.query", {view: $("v"), selector: ".cm-placeholder"}))],
      {deco: $("deco"), aria: $("aria"), dom: $("dom"), drawn: $("drawn"), widget: $("w2"), typed: $("typed"), typedIsNone: $("isNone"), drawnTyped: $("drawnTyped"),
       ariaTyped: $("ariaTyped"), backIsSameSet: $("back"), drawnBack: $("drawnBack")})
  }
  await F("view.cm6.190", [`${PH}.B1`, `${PH}.B2`], "ph.emptyString",
    [st("e", op("ext.placeholder", {content: ""})), st("p", op("ext.plugin", {of: $("e")})), ...mount("", [$("e")]), st("isArray", op("ext.isArray", {of: $("e")})),
     st("deco", listOf(decoOf())), st("aria", op("view.contentAttr", {view: $("v"), name: "aria-placeholder"}))], {isArray: $("isArray"), deco: $("deco"), aria: $("aria")})
  await F("view.cm6.190", [`${PH}.B1`, `${PH}.B2`], "ph.nonEmpty",
    [st("e", op("ext.placeholder", {content: "Type"})), st("p", op("ext.plugin", {of: $("e")})), ...mount("x\u{1F600}", [$("e")]),
     st("deco", listOf(decoOf())), st("drawn", op("view.query", {view: $("v"), selector: ".cm-placeholder"})), st("aria", op("view.contentAttr", {view: $("v"), name: "aria-placeholder"}))],
    {deco: $("deco"), drawn: $("drawn"), aria: $("aria")})
  await F("view.cm6.190", ["view.Placeholder.toDOM.B1", `${PH}.B1`], "ph.content",
    [st("el", op("dom.element", {tag: "em", text: "hint"})), st("fn", op("fn.content", {tag: "strong", text: "fn"})),
     st("e1", op("ext.placeholder", {content: $("el")})), st("e2", op("ext.placeholder", {content: $("fn")})), ...mount("", [$("e1"), $("e2")]),
     st("drawCalls", op("fn.calls", {of: $("fn")})),
     st("w1", op("deco.widget", {of: op("item", {of: op("set.values", {of: decoOf("e1")}), index: 0})})),
     st("w2", op("deco.widget", {of: op("item", {of: op("set.values", {of: decoOf("e2")}), index: 0})})),
     st("a", op("widget.toDOMElement", {of: $("w1"), view: $("v")})), st("b", op("widget.toDOMElement", {of: $("w1"), view: $("v")})),
     st("notGiven", op("not", {of: op("same", {a: op("dom.firstChild", {of: $("a")}), b: $("el")})})),
     st("notPrevious", op("not", {of: op("same", {a: op("dom.firstChild", {of: $("a")}), b: op("dom.firstChild", {of: $("b")})})})),
     st("da", op("dom.describe", {of: $("a")})), st("dc", op("dom.describe", {of: op("dom.firstChild", {of: $("a")})})),
     st("fdom", op("widget.toDOM", {of: $("w2"), view: $("v")})), st("calls", op("fn.calls", {of: $("fn")})),
     st("aria", op("view.contentAttr", {view: $("v"), name: "aria-placeholder"})), st("drawn", op("view.query", {view: $("v"), selector: ".cm-placeholder"}))],
    {drawCalls: $("drawCalls"), cloneIsNotGiven: $("notGiven"), cloneIsNew: $("notPrevious"), dom: $("da"), clone: $("dc"), fnDom: $("fdom"), calls: $("calls"), aria: $("aria"), drawn: $("drawn")})
  const coordsCase = async (bs: string[], name: string, content: any, extra: any[], text: boolean) => F("view.cm6.190", bs, "ph." + name,
    [st("c", content), st("e", op("ext.placeholder", {content: $("c")})), ...mount("", [$("e"), ...extra]),
     st("coords", op("view.coordsAtPos", {view: $("v"), pos: 0})), st("style", op("view.lineStyle", {view: $("v")})),
     ...(text === null ? [] : [st("rect", op("view.firstChildRect", {view: $("v"), selector: ".cm-placeholder", text}))])],
    {coords: $("coords"), lineStyle: $("style"), ...(text === null ? {} : {contentRect: $("rect")})})
  const tall = op("dom.element", {tag: "div", text: "big", style: {height: "100px", display: "inline-block"}})
  await coordsCase(["view.Placeholder.coordsAt.B1", "view.Placeholder.coordsAt.B2"], "coords", let_("Type here"), [], true)
  await coordsCase(["view.Placeholder.coordsAt.B2"], "coordsAstral", let_("\u{1F600}\u{1D400}"), [], true)
  await coordsCase(["view.Placeholder.coordsAt.B2"], "coordsTall", tall, [], false)
  await coordsCase(["view.Placeholder.coordsAt.B2"], "coordsRtl", let_("Type"), [op("ext.contentAttributes", {attrs: {dir: "rtl"}})], true)
  await coordsCase(["view.Placeholder.coordsAt.B2"], "coordsNormal", tall, [op("ext.theme", {spec: {".cm-line": {lineHeight: "normal"}}})], false)
  await coordsCase(["view.Placeholder.coordsAt.B1"], "coordsNoRect", op("dom.element", {tag: "span"}), [op("ext.contentAttributes", {attrs: {dir: "rtl"}})], null as any)
  // astral variants of the cases above whose outputs hold positions (the text classes check), appended last so that
  // the earlier fixtures keep their ids
  for (const [name, ml] of [["splitDefaultAstral", undefined], ["splitMaxLengthNullAstral", null]] as any[]) {
    const fold = op("ext.decorations", {set: op("decoration.set", {of: op("deco.range", {deco: rp({}), from: 11, to: 33})})})
    await mdSeq("view.cm6.213", ["view.matchRanges.B2", "view.iterMatches.B1", `${MD}.createDeco.B1`, `${MD}.constructor.B6`],
      "md." + name, mdSetup("\u{1F600} " + digits.slice(2), {source: "\\d", maxLength: ml, extra: [fold]}), [
        ["insertAtStart", [`${MD}.updateDeco.B2`], [ins(0, "\u{1D400}")]]])
  }
  await F("view.cm6.189", ["view.highlightActiveLine.B1", "view.highlightActiveLine.B2"], "al.initAstral",
    [...alSetup("\u{1F600}ne\ntwo"), alSnap("d"), st("cls", classes(decoOf()))], {sameExtension: $("same"), deco: $("d"), classes: $("cls")})
  // TabWidget (special-chars.ts:171-185), reached when a client's regexp matches a tab (the S2 fix run),
  // appended last so that the earlier fixtures keep their ids: eq and compare between two tabs of one width and against a
  // special-character widget; the drawn element kept when a re-match gives an equal widget; scaled editors (fractional
  // widths); a tab after a grapheme cluster and tabs after a CRLF line break
  const TW = "view.TabWidget"
  const tabAdd = rec({addSpecialChars: $("add")})
  await F("view.cm6.187", [`${TW}.constructor.B1`, `${TW}.eq.B1`, `${SC}.B3`], "tab.eq",
    [st("add", re("\\t", "")), ...scMount("\tx\n\ty\n\u0000", tabAdd, [op("ext.tabSize", {size: 4})]), ...scSnap,
     st("d", op("set.values", {of: $("set")})),
     st("a", op("deco.widget", {of: op("item", {of: $("d"), index: 0})})), st("b", op("deco.widget", {of: op("item", {of: $("d"), index: 1})})),
     st("c", op("deco.widget", {of: op("item", {of: $("d"), index: 2})})),
     st("r", rec({eq: op("widget.call", {of: $("a"), method: "eq", other: $("b")}), compare: op("widget.compare", {a: $("a"), b: $("b")}),
       decoEq: op("deco.eq", {a: op("item", {of: $("d"), index: 0}), b: op("item", {of: $("d"), index: 1})}), sameWidget: op("same", {a: $("a"), b: $("b")}),
       eqSpecial: op("widget.call", {of: $("a"), method: "eq", other: $("c")}), compareSpecial: op("widget.compare", {a: $("a"), b: $("c")}),
       specialCompareTab: op("widget.compare", {a: $("c"), b: $("a")}),
       decoEqSpecial: op("deco.eq", {a: op("item", {of: $("d"), index: 0}), b: op("item", {of: $("d"), index: 2})})}))],
    {...scOut, results: $("r")})
  for (const [name, doc] of [["tab.redraw", "\tx"], ["tab.redrawAstral", "\u{1F600}\tx"]] as [string, string][]) {
    const t = doc.indexOf("\t")
    const retab = dispatch(rec({changes: rec({from: t, to: t + 1, insert: "\t"})}))
    await F("view.cm6.187", [`${TW}.eq.B1`, `${TW}.eq.B2`, `${TW}.toDOM.B1`, `${SC}.B3`], name,
      [st("add", re("\\t", "")), ...scMount(doc, tabAdd, [op("ext.tabSize", {size: 4})]), ...scSnap, st("vals0", let_($("vals"))),
       st("el0", op("view.queryElement", {view: $("v"), selector: ".cm-tab"})), st("drawn0", op("view.query", {view: $("v"), selector: ".cm-tab"})),
       st("w0", op("deco.widget", {of: op("item", {of: op("set.values", {of: $("set")}), index: 0})})),
       retab, ...scSnap, st("vals1", let_($("vals"))), st("deco1", let_($("deco"))),
       st("el1", op("view.queryElement", {view: $("v"), selector: ".cm-tab"})), st("drawn1", op("view.query", {view: $("v"), selector: ".cm-tab"})),
       st("w1", op("deco.widget", {of: op("item", {of: op("set.values", {of: $("set")}), index: 0})})),
       retab, ...scSnap,
       st("el2", op("view.queryElement", {view: $("v"), selector: ".cm-tab"})), st("drawn2", op("view.query", {view: $("v"), selector: ".cm-tab"})),
       st("w2", op("deco.widget", {of: op("item", {of: op("set.values", {of: $("set")}), index: 0})})),
       st("r", rec({eq01: op("widget.call", {of: $("w0"), method: "eq", other: $("w1")}), eq12: op("widget.call", {of: $("w1"), method: "eq", other: $("w2")}),
         sameWidget12: op("same", {a: $("w1"), b: $("w2")}), elementKept01: op("same", {a: $("el0"), b: $("el1")}), elementKept12: op("same", {a: $("el1"), b: $("el2")})}))],
      {built: $("vals0"), drawnBuilt: $("drawn0"), rematched: $("vals1"), rematchedDeco: $("deco1"), drawnRematched: $("drawn1"),
       rematchedAgain: $("vals"), rematchedAgainDeco: $("deco"), drawnRematchedAgain: $("drawn2"), results: $("r")})
  }
  for (const k of [1.5, 1.3, 0.7]) {
    await F("view.cm6.187", [`${TW}.constructor.B1`, `${TW}.toDOM.B1`, `${SC}.B3`], "tab.scaled" + String(k).replace(".", "_"),
      [st("add", re("\\t", "")), ...scMount("\tx", tabAdd, [op("ext.theme", {spec: {"&": {transform: `scale(${k})`, transformOrigin: "0 0"}}})]),
       dispatch(rec({changes: rec({from: 0, to: 1, insert: "\t"})})), ...scSnap, scDoms, st("cw", op("view.charWidth", {view: $("v")}))],
      {...scOut, doms: $("doms"), charWidth: $("cw")})
  }
  await F("view.cm6.187", [`${TW}.constructor.B1`, `${SC}.B3`], "tab.columns",
    [st("add", re("\\t", "")), ...scMount("e\u0301\tx\r\n\t\ty\n\u{1D400}\u0301\ta", tabAdd), ...scSnap, st("info", op("view.docInfo", {view: $("v")}))],
    {...scOut, docInfo: $("info")})
  // the empty match: MatchDecorator loops on /x*/g (matchdecorator.ts:6-12; Q35, property 10 of docs/parity/ferrum-view/plan.md)
  {
    const input = {steps: [st("re", re("x*", "g")), st("mark", mk({class: "m"})), st("m", op("matcher.make", {regexp: $("re"), mode: "deco", deco: $("mark")})),
      ...mount("ab", []), st("r", listOf(op("matcher.createDeco", {matcher: $("m"), view: $("v")})))], out: {deco: $("r")}, case: "md.emptyMatch", engine}
    write("view.cm6.213", ["view.iterMatches.B1"], input, b.run(input, 2000)); n++
  }
  await b.close()  // waits for the runs not awaited above
  console.error(`decoration gen: ${n} fixtures, ${((Date.now() - t0) / n).toFixed(0)} ms per program`)
}
main().catch(e => { console.error(e); process.exit(1) })
