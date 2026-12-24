// S4 generator of chunk `decoration` (ferrum-view): the fixtures the S4 matcher run (docs/parity/ferrum-view/cards/
// spec-auditor.md "decoration matcher") wrote to settle entries of docs/parity/ferrum-view/raw/decoration-blind.jsonl
// that the fixtures of gen.ts did not cross. It appends to docs/parity/ferrum-view/fixtures/decoration.jsonl after
// gen.ts's F0333 (fixtureWriter(path, false), ids from F0334); oracle/cm6/order.json runs it after gen.ts. Run from the
// repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/decoration/gen-s4.ts
// Each fixture is a program of interp.ts (its header documents every op; this run added dom.node, ext.decorationsFn,
// ext.decorationsField and matcher.make's `throws`), run in the page of tools/cm6/browser.ts (linux), each program in a fresh document and
// realm. Case names start with "s4.".
//
// Seed: none: every case is fixed (no draw from rng); the cases are the inputs each blind entry names.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: the empty document (placeholder with a comment node or an empty fragment), a document of one line
//     break (placeholder), an empty set start (MatchDecorator's update path with a regexp matching "");
//   single element / many: one mark mapped through each change; two visible ranges touched by one transaction;
//   equal and duplicate elements: attribute objects equal by value, by key set, null and {}; a re-match that adds a
//     decoration equal to one kept (s4.md.crossingDup);
//   adjacent, overlapping, nested: an inclusive mark ending where a widget sits (a further layer), a non-inclusive one;
//   boundaries: insertions at a mark's and a replacement's start and end, deletions that collapse them, the viewport's
//     edge in a 600-line document (active line outside the viewport), a match crossing the re-matched range's end;
//   consumer and extreme values: block replacements with one inclusive side, block widgets from a function source;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: astral insertions in the mapping cases, a regexp without the u
//     flag on surrogate halves, NBSP, U+2028, U+2029, U+3000 and a CR left in the line by a custom line separator in
//     the whitespace cases, astral variants of the positioned cases;
//   100 times the typical size: the 600-line document (s4.al.outsideViewport).
import {openBrowser} from "@harness/browser"
import {fixtureWriter} from "@harness/lib"

const FIXTURES = "docs/parity/ferrum-view/fixtures/decoration.jsonl"
const FIRST_ID = 334
const A = "\u{1F600}"

// --- program builders (as in gen.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => e.op == "map" ? {op: "let", value: e, as} : {...e, as}
const let_ = (v: any) => op("let", {value: v})
const rec = (o: any) => op("record", {of: o})
const lst = (xs: any[]) => op("list", {of: xs})
const re = (source: string, flags: string) => op("regexp", {source, flags})
const mount = (doc: any, extensions: any[], as = "v") => [st(as, op("view.mount", {doc, extensions})), op("clock.advance", {ms: 100})]
const dispatch = (spec: any, view = "v") => op("view.dispatch", {view: $(view), spec})
const decoOf = (plugin = "p", view = "v") => op("plugin.decorations", {view: $(view), plugin: $(plugin)})
const listOf = (set: any) => op("set.list", {of: set})
const mk = (spec: any) => op("decoration.mark", {spec: let_(spec)})
const wd = (spec: any) => op("decoration.widget", {spec: rec(spec)})
const rp = (spec: any) => op("decoration.replace", {spec: rec(spec)})
const range = (deco: any, from: number, to?: number) => op("deco.range", {deco, from, ...(to !== undefined ? {to} : {})})
const ins = (from: number, insert: any, to?: number) => dispatch(rec({changes: rec({from, ...(to !== undefined ? {to} : {}), insert})}))
const classes = (set: any) => op("map", {over: op("set.values", {of: set}), as: "x", do: op("item", {of: op("deco.spec", {of: $("x")}), index: "class"})})

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "decoration"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let n = 0, t0 = Date.now()
  const F = (item: string, behaviors: string[], name: string, steps: any[], out: any, extra: any = {}, ms?: number) => {
    const input = {steps, out, case: name, ...extra, engine}
    write(item, behaviors, input, ms ? b.run(input, ms) : b.run(input), `F${String(FIRST_ID + n).padStart(4, "0")}`); n++
  }

  // ===== decoration.ts: mapping of one-sided inclusive marks and replacements (blind entries of view.cm6.125, 127,
  // 279, 280, 281). The decoration sits at 3-5 in a document of length 10.
  const maps = (d: any) => {
    const m = (changes: any) => listOf(op("set.map", {of: $("s"), changes, length: 10}))
    return {steps: [st("s", op("decoration.set", {of: [range(d, 3, 5)]})),
      st("insAt3", m({from: 3, insert: "X"})), st("insAt5", m({from: 5, insert: "X"})),
      st("insAstralAt3", m({from: 3, insert: A})), st("insAstralAt5", m({from: 5, insert: A})),
      st("delInside", m({from: 3, to: 5})), st("delAround", m({from: 2, to: 6})), st("delStart", m({from: 3, to: 4}))],
      out: {insAt3: $("insAt3"), insAt5: $("insAt5"), insAstralAt3: $("insAstralAt3"), insAstralAt5: $("insAstralAt5"),
        delInside: $("delInside"), delAround: $("delAround"), delStart: $("delStart")}}
  }
  for (const [name, spec, item, bs] of [
    ["incStart", {inclusiveStart: true}, "view.cm6.280", ["view.Decoration^mark.B2", "view.MarkDecorationSpec.inclusiveStart.B1", "view.DecorationSet.B1"]],
    ["incEnd", {inclusiveEnd: true}, "view.cm6.281", ["view.Decoration^mark.B2", "view.MarkDecorationSpec.inclusiveEnd.B1", "view.DecorationSet.B1"]],
  ] as [string, any, string, string[]][]) {
    const {steps, out} = maps(mk(spec))
    F(item, bs, "s4.map.mark." + name, steps, out)
  }
  for (const [name, spec, bs] of [
    ["incStart", {inclusiveStart: true}, ["view.ReplaceDecorationSpec.inclusiveStart.B1"]],
    ["incEnd", {inclusiveEnd: true}, ["view.ReplaceDecorationSpec.inclusiveEnd.B1"]],
    ["blockIncStartFalse", {block: true, inclusiveStart: false}, ["view.ReplaceDecorationSpec.inclusiveStart.B1", "view.ReplaceDecorationSpec.block.B1"]],
    ["blockIncEndFalse", {block: true, inclusiveEnd: false}, ["view.ReplaceDecorationSpec.inclusiveEnd.B1", "view.ReplaceDecorationSpec.block.B1"]],
  ] as [string, any, string[]][]) {
    const {steps, out} = maps(rp(spec))
    F("view.cm6.127", ["view.Decoration^replace.B3", "view.DecorationSet.B1", ...bs], "s4.map.replace." + name, steps, out)
  }

  // ===== decoration.ts: attribute objects in eq (view.cm6.124)
  const eq = (a: any, b: any) => op("deco.eq", {a, b})
  F("view.cm6.124", ["view.Decoration.eq.B1", "view.Decoration.eq.B2"], "s4.eq.attrs", [st("r", lst([
    eq(mk({attributes: {a: "1"}}), mk({attributes: {a: 1}})),
    eq(mk({attributes: {a: "1"}}), mk({attributes: {a: "1", b: "2"}})),
    eq(mk({attributes: null}), mk({})),
    eq(mk({attributes: null}), mk({attributes: {}})),
    eq(mk({class: "a", attributes: {class: "b"}}), mk({attributes: {class: "a b"}})),
    eq(mk({class: "a", attributes: {class: "b"}}), mk({attributes: {class: "b a"}})),
    eq(op("decoration.line", {spec: let_({attributes: null})}), op("decoration.line", {spec: let_({attributes: {}})})),
    eq(op("decoration.line", {spec: let_({attributes: {a: "1"}})}), op("decoration.line", {spec: let_({attributes: {a: 1}})})),
    eq(op("decoration.line", {spec: let_({attributes: {a: "1", b: "2"}})}), op("decoration.line", {spec: let_({attributes: {b: "2", a: "1"}})})),
  ]))], {results: $("r")})

  // ===== decoration.ts / state RangeSet: a point after an inclusive mark's end goes to a further layer (view.cm6.129)
  for (const [name, spec] of [["inclusive", {inclusive: true}], ["nonInclusive", {}]] as [string, any][])
    F("view.cm6.129", ["view.Decoration^set.B2", "view.Decoration^set.B1"], "s4.set.layers." + name, [
      st("s", op("decoration.set", {of: [range(mk(spec), 1, 3), range(wd({widget: op("widget.make", {cls: "V"})}), 3)]})),
      st("l", listOf($("s"))), st("nl", op("set.hasNextLayer", {of: $("s")})), st("size", op("set.size", {of: $("s")}))],
      {list: $("l"), nextLayer: $("nl"), size: $("size")})

  // ===== decorations given through a function (EditorView.decorations.of(() => set)) against a static set
  // (view.cm6.126, 127, 289, 294; the throws are render's, buildtile.ts:528-532)
  const W = () => op("widget.make", {cls: "V"})
  for (const [name, item, bs, set] of [
    ["blockWidget", "view.cm6.289", ["view.WidgetDecorationSpec.block.B1"], [range(wd({widget: W(), block: true}), 3)]],
    ["blockReplace", "view.cm6.294", ["view.ReplaceDecorationSpec.block.B1"], [range(rp({block: true}), 0, 2)]],
    ["lineBreakReplace", "view.cm6.127", ["view.Decoration^replace.B1"], [range(rp({}), 1, 4)]],
    ["inlineWidget", "view.cm6.126", ["view.Decoration^widget.B1"], [range(wd({widget: W(), side: 1}), 1)]],
  ] as [string, string, string[], any[]][]) {
    for (const how of ["fn", "static"]) {
      const ext = how == "fn" ? op("ext.decorationsFn", {set: $("set")}) : op("ext.decorations", {set: $("set")})
      F(item, bs, `s4.source.${name}.${how}`, [st("set", op("decoration.set", {of: set})), st("log", lst([])),
        st("mounted", op("try", {mode: "okOrError", steps: [st("v", op("view.mount", {doc: "ab\ncd", extensions: [ext, op("ext.exceptionSink", {log: $("log")})]}))]}))],
        {mounted: $("mounted"), log: $("log")})
    }
  }

  // ===== placeholder.ts: content nodes that are not elements or text (view.cm6.190, clientRectsFor's other node,
  // placeholder.ts:23-24)
  for (const kind of ["comment", "fragment"])
    F("view.cm6.190", ["view.Placeholder.coordsAt.B1", "view.Placeholder.toDOM.B1"], "s4.ph.node." + kind, [
      st("c", op("dom.node", kind == "comment" ? {kind, text: "hint"} : {kind})), st("e", op("ext.placeholder", {content: $("c")})), ...mount("", [$("e")]),
      st("drawn", op("view.query", {view: $("v"), selector: ".cm-placeholder"})),
      st("coords", op("view.coordsAtPos", {view: $("v"), pos: 0})),
      st("lineStyle", op("view.lineStyle", {view: $("v")}))],
      {drawn: $("drawn"), coords: $("coords"), lineStyle: $("lineStyle")}, kind == "comment" ? {} : {note: "dom.node fragment reads no text"})
  // a document of one line break (view.cm6.190, placeholder.ts:50)
  for (const [name, doc, del] of [["lineBreakOnly", "\n", 1], ["astralOnly", A, 2]] as [string, string, number][])
    F("view.cm6.190", ["view.placeholder.B2"], "s4.ph." + name, [
      st("e", op("ext.placeholder", {content: "Hint"})), st("p", op("ext.plugin", {of: $("e")})), ...mount(doc, [$("e")]),
      st("info", op("view.docInfo", {view: $("v")})), st("before", listOf(decoOf())), st("drawnBefore", op("view.query", {view: $("v"), selector: ".cm-placeholder"})),
      ins(0, "", del), st("after", listOf(decoOf())), st("drawnAfter", op("view.query", {view: $("v"), selector: ".cm-placeholder"}))],
      {docInfo: $("info"), before: $("before"), drawnBefore: $("drawnBefore"), after: $("after"), drawnAfter: $("drawnAfter")})
  // ignoreEvent of this chunk's widgets (called by DOMObserver.onSelectionChange, domobserver.ts:187, DROP; and by
  // eventBelongsToEditor, input chunk)
  F("view.cm6.190", ["view.placeholder.B2"], "s4.widgets.ignoreEvent", [
    st("e", op("ext.placeholder", {content: "Hint"})), st("p", op("ext.plugin", {of: $("e")})), ...mount("", [$("e")]),
    st("ph", op("widget.call", {of: op("deco.widget", {of: op("item", {of: op("set.values", {of: decoOf()}), index: 0})}), method: "ignoreEvent"})),
    st("add", re("\\t", "")), st("sc", op("ext.specialChars", {config: rec({addSpecialChars: $("add")})})), st("q", op("ext.plugin", {of: $("sc")})),
    ...mount("\u0001\t", [$("sc")], "w"),
    st("vals", op("set.values", {of: decoOf("q", "w")})),
    st("special", lst([op("widget.internal", {of: op("deco.widget", {of: op("item", {of: $("vals"), index: 0})}), name: "class"}),
      op("widget.call", {of: op("deco.widget", {of: op("item", {of: $("vals"), index: 0})}), method: "ignoreEvent"})])),
    st("tab", lst([op("widget.internal", {of: op("deco.widget", {of: op("item", {of: $("vals"), index: 1})}), name: "class"}),
      op("widget.call", {of: op("deco.widget", {of: op("item", {of: $("vals"), index: 1})}), method: "ignoreEvent"})]))],
    {placeholder: $("ph"), special: $("special"), tab: $("tab")})

  // ===== active-line.ts: the head outside the viewport in a 600-line document (view.cm6.189)
  for (const [variant, first] of [["ascii", "line 0"], ["astral", A + "line 0"]] as [string, string][]) {
    const lines = [first]; for (let i = 1; i < 600; i++) lines.push("line " + i)
    const doc = lines.join("\n"), d = variant == "astral" ? 2 : 0
    const at = (l: number) => doc.split("\n").slice(0, l).reduce((s, x) => s + x.length + 1, 0)
    F("view.cm6.189", ["view.highlightActiveLine.B2", "view.highlightActiveLine.B3"], "s4.al.outsideViewport." + variant, [
      st("p", op("ext.activeLine")), ...mount(doc, [$("p")]), st("vp", op("view.viewport", {view: $("v")})),
      dispatch(rec({selection: rec({anchor: at(500) + 3})})), st("vpAfter", op("view.viewport", {view: $("v")})),
      st("outside", listOf(decoOf())), st("blockOutside", op("view.lineBlockFrom", {view: $("v"), pos: at(500) + 3})),
      dispatch(rec({selection: rec({anchor: at(3) + 2})})), st("inside", listOf(decoOf()))],
      {viewport: $("vp"), viewportAfter: $("vpAfter"), outside: $("outside"), blockOutside: $("blockOutside"), inside: $("inside")}, {note: `line 500 starts at ${at(500)}, line 3 at ${at(3)}; first line offset ${d}`})
  }

  // ===== matchdecorator.ts
  const MD = "view.MatchDecorator"
  const mdSetup = (doc: any, o: {source?: string, flags?: string, boundary?: string, maxLength?: any, extra?: any[], mode?: string, adds?: any[]} = {}) => [
    st("re", re(o.source ?? "\\d+", o.flags ?? "g")),
    ...(o.boundary !== undefined ? [st("bd", re(o.boundary, ""))] : []),
    st("mark", mk({class: "m"})),
    st("m", op("matcher.make", {regexp: $("re"), mode: o.mode ?? "fn", deco: $("mark"), ...(o.adds ? {adds: o.adds} : {}),
      ...(o.boundary !== undefined ? {boundary: $("bd")} : {}), ...(o.maxLength !== undefined ? {maxLength: o.maxLength} : {})})),
    st("p", op("matcher.plugin", {matcher: $("m")})),
    ...mount(doc, [$("p"), ...(o.extra ?? [])])]
  const snapSteps = [st("deco", listOf(decoOf())), st("calls", op("matcher.calls", {matcher: $("m")})), st("updates", op("matcher.updates", {matcher: $("m")})),
    st("doc", op("view.doc", {view: $("v")})), st("vis", op("view.visibleRanges", {view: $("v")}))]
  const snapOut = {deco: $("deco"), calls: $("calls"), updates: $("updates"), doc: $("doc"), visible: $("vis")}
  const clear = [st("_calls", op("matcher.calls", {matcher: $("m")})), st("_updates", op("matcher.updates", {matcher: $("m")}))]
  const md = (item: string, bs: string[], name: string, setup: any[], steps: any[], extra: any = {}) =>
    F(item, bs, name, [...setup, ...(steps.length ? clear : []), ...steps, ...snapSteps], snapOut, extra)

  // a regexp matching "" reaching updateRange's single-line loop (view.cm6.211, matchdecorator.ts:138)
  F("view.cm6.211", [`${MD}.B2`, "view.iterMatches.B1", `${MD}.updateDeco.B7`], "s4.md.emptyMatchUpdate", [
    st("re", re("x*", "g")), st("mark", mk({class: "m"})), st("m", op("matcher.make", {regexp: $("re"), mode: "deco", deco: $("mark")})),
    st("p", op("matcher.plugin", {matcher: $("m"), start: op("decoration.none")})), ...mount("ab", [$("p")]),
    ins(1, "c"), st("updates", op("matcher.updates", {matcher: $("m")}))], {updates: $("updates")}, {}, 2000)

  // the same with a widget decoration, which deco.range accepts at an empty range, and with a function returning null
  F("view.cm6.211", [`${MD}.B2`, "view.iterMatches.B1", `${MD}.updateDeco.B7`], "s4.md.emptyMatchUpdate.widget", [
    st("re", re("x*", "g")), st("w", wd({widget: op("widget.make", {cls: "V"})})), st("m", op("matcher.make", {regexp: $("re"), mode: "deco", deco: $("w")})),
    st("p", op("matcher.plugin", {matcher: $("m"), start: op("decoration.none")})), ...mount("ab", [$("p")]),
    ins(1, "c"), st("updates", op("matcher.updates", {matcher: $("m")}))], {updates: $("updates")}, {}, 2000)
  F("view.cm6.211", [`${MD}.B2`, "view.iterMatches.B1", `${MD}.updateDeco.B7`, `${MD}.constructor.B3`], "s4.md.emptyMatchUpdate.nullFn", [
    st("re", re("x*", "g")), st("m", op("matcher.make", {regexp: $("re"), mode: "fn"})),
    st("p", op("matcher.plugin", {matcher: $("m"), start: op("decoration.none")})), ...mount("ab", [$("p")]),
    ins(1, "c"), st("updates", op("matcher.updates", {matcher: $("m")}))], {updates: $("updates")}, {}, 2000)

  // flags other than g (view.cm6.212)
  for (const [name, source, flags, doc] of [["sticky", "a", "gy", "aab a\naa"], ["ignoreCase", "A", "gi", "aAb a\nA"], ["multiline", "^a|a$", "gm", "ab a\na"]] as [string, string, string, string][]) {
    md("view.cm6.212", [`${MD}.constructor.B1`, `${MD}.constructor.B7`, "view.iterMatches.B1"], "s4.md.flags." + name, mdSetup(doc, {source, flags}), [])
    md("view.cm6.212", [`${MD}.updateDeco.B7`, `${MD}.constructor.B7`], "s4.md.flags." + name + ".insert", mdSetup(doc, {source, flags}), [ins(3, "a")])
  }

  // a callback that throws (view.cm6.212): createDeco called directly, a plugin's construction, a plugin's update
  for (const mode of ["fn", "decorate"]) {
    const make = (doc: string) => [st("re", re("x", "g")), st("mark", mk({class: "m"})),
      st("m", op("matcher.make", {regexp: $("re"), mode, deco: $("mark"), throws: true, ...(mode == "decorate" ? {adds: [["from", 0, "to", 0]]} : {})})),
      st("log", lst([])), st("p", op("matcher.plugin", {matcher: $("m")}))]
    F("view.cm6.212", [`${MD}.constructor.B8`, `${MD}.constructor.B2`, `${MD}.constructor.B3`, `${MD}.createDeco.B1`], `s4.md.throws.${mode}.createDeco`, [
      ...make("axb"), ...mount("axb", []),
      st("r", op("try", {mode: "okOrError", steps: [op("matcher.createDeco", {matcher: $("m"), view: $("v")})]})),
      st("calls", op("matcher.calls", {matcher: $("m")}))], {result: $("r"), calls: $("calls")})
    F("view.cm6.212", [`${MD}.constructor.B8`, `${MD}.createDeco.B1`], `s4.md.throws.${mode}.construct`, [
      ...make("axb"), ...mount(mode == "decorate" ? A + "xb" : "axb", [$("p"), op("ext.exceptionSink", {log: $("log")})]),
      st("has", op("view.plugin", {view: $("v"), plugin: $("p")})), st("deco", decoOf()),
      st("calls", op("matcher.calls", {matcher: $("m")})), st("updates", op("matcher.updates", {matcher: $("m")}))],
      {log: $("log"), plugin: $("has"), decorations: $("deco"), calls: $("calls"), updates: $("updates")})
    F("view.cm6.212", [`${MD}.constructor.B8`, `${MD}.updateDeco.B3`, `${MD}.updateDeco.B7`], `s4.md.throws.${mode}.update`, [
      ...make("ab"), ...mount("ab", [$("p"), op("ext.exceptionSink", {log: $("log")})]),
      ins(1, "x"), st("has", op("view.plugin", {view: $("v"), plugin: $("p")})), st("deco", decoOf()),
      ins(0, "x"), st("has2", op("view.plugin", {view: $("v"), plugin: $("p")})),
      st("calls", op("matcher.calls", {matcher: $("m")})), st("updates", op("matcher.updates", {matcher: $("m")}))],
      {log: $("log"), pluginAfterThrow: $("has"), decorations: $("deco"), pluginAfterNextUpdate: $("has2"), calls: $("calls"), updates: $("updates")})
  }

  // surrogate halves without the u flag (view.cm6.213)
  for (const flags of ["g", "gu"]) {
    md("view.cm6.213", ["view.iterMatches.B1", `${MD}.createDeco.B1`, `${MD}.constructor.B7`], "s4.md.halves." + flags, mdSetup("a" + A + "b", {source: "[^ab]", flags}), [])
    md("view.cm6.213", [`${MD}.updateDeco.B7`, `${MD}.constructor.B7`], "s4.md.halves." + flags + ".insert", mdSetup("a" + A + "b", {source: "[^ab]", flags}), [ins(1, "c" + A)])
  }

  // ^ on the single-line path (whole line, lastIndex) against the multi-line path (pieces from start) (view.cm6.214)
  for (const [variant, doc, d] of [["ascii", "aa bb\ncc dd", 0], ["astral", A + "a bb\ncc dd", 1]] as [string, string, number][]) {
    const setup = mdSetup(doc, {source: "^\\S+", boundary: "\\s"})
    md("view.cm6.214", [`${MD}.updateDeco.B11`, `${MD}.updateDeco.B6`, `${MD}.updateDeco.B7`], `s4.md.anchorPaths.oneLine.${variant}`, setup, [ins(4 + d, "x")])
    md("view.cm6.214", [`${MD}.updateDeco.B11`, `${MD}.updateDeco.B6`, `${MD}.updateDeco.B8`], `s4.md.anchorPaths.twoLines.${variant}`, setup, [ins(4 + d, "x\ny", 7 + d)])
  }

  // a re-match whose new match crosses the re-matched range's end beside a kept decoration (view.cm6.214)
  for (const [variant, doc, d] of [["ascii", "aa bb aa", 0], ["astral", A + "aa bb aa", 2]] as [string, string, number][])
    md("view.cm6.214", [`${MD}.updateDeco.B12`, `${MD}.updateDeco.B10`, `${MD}.updateDeco.B9`, `${MD}.updateDeco.B6`], "s4.md.crossingDup." + variant,
      mdSetup(doc, {source: "a+ b", boundary: "\\s"}), [ins(1 + d, "a")])

  // one transaction touching two visible ranges split by a replaced range that a state field maps, so that the
  // visible ranges map and viewportMoved stays false (view.cm6.214, matchdecorator.ts:119)
  const splitDoc = "1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5\nx 1 2"
  const hide = op("ext.decorationsField", {set: op("decoration.set", {of: range(rp({}), 10, 32)})})
  md("view.cm6.214", [`${MD}.updateDeco.B5`, `${MD}.updateDeco.B3`], "s4.md.twoVisible",
    mdSetup(splitDoc, {source: "\\d", mode: "decorate", adds: [["from", 0, "to", 0]], maxLength: 3, extra: [hide]}),
    [dispatch(rec({changes: lst([rec({from: 2, insert: "7"}), rec({from: 40, insert: "8"})])}))])
  md("view.cm6.214", [`${MD}.updateDeco.B5`, `${MD}.updateDeco.B3`], "s4.md.twoVisible.astral",
    mdSetup(A + splitDoc, {source: "\\d", mode: "decorate", adds: [["from", 0, "to", 0]], maxLength: 3,
      extra: [op("ext.decorationsField", {set: op("decoration.set", {of: range(rp({}), 12, 34)})})]}),
    [dispatch(rec({changes: lst([rec({from: 4, insert: "7"}), rec({from: 42, insert: "8"})])}))])

  // ===== highlight-space.ts: whitespace classes and a CR left in the line (view.cm6.270, 271)
  for (const [name, doc, extra] of [
    ["classes", "a b c  \n　 \n x  \n\u{1F600}  ", []],
    ["loneCR", "a \r\nb\r\n\r\n" + A + "\r", [op("ext.lineSeparator", {sep: "\n"})]],
  ] as [string, string, any[]][])
    F("view.cm6.271", ["view.highlightTrailingWhitespace.B1", "view.highlightWhitespace.B2"], "s4.ws." + name, [
      st("ws", op("ext.whitespace")), st("tr", op("ext.trailingWhitespace")), ...mount(doc, [$("ws"), $("tr"), ...extra]),
      st("wsDeco", listOf(decoOf("ws"))), st("wsCls", classes(decoOf("ws"))), st("trDeco", listOf(decoOf("tr"))), st("info", op("view.docInfo", {view: $("v")}))],
      {ws: $("wsDeco"), wsClasses: $("wsCls"), tr: $("trDeco"), docInfo: $("info")})

  await b.close()
  console.error(`decoration gen-s4: ${n} fixtures, F${String(FIRST_ID).padStart(4, "0")} to F${String(FIRST_ID + n - 1).padStart(4, "0")}, ${((Date.now() - t0) / n).toFixed(0)} ms per program`)
}
main().catch(e => { console.error(e); process.exit(1) })
