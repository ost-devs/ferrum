// First generator of chunk `render` (ferrum-view), part 1 (docs/parity/ferrum-view/cards/spec-auditor.md "render (b),
// part 1"): the fixtures of the first 86 behaviors of docs/parity/ferrum-view/raw/render-behaviors.jsonl (theme.ts,
// attributes.ts, BlockWrapper, the attribute, theme and style facets, the class fields of mark and line decorations,
// gutters, layers and dialogs, block wrappers as drawn, the widget lifecycle calls, the base themes of draw-selection.ts
// and tooltip.ts) and of the first five rows of raw/render-throws.jsonl. It starts docs/parity/ferrum-view/fixtures/render.jsonl;
// gen-2.ts to gen-4.ts append to it (oracle/cm6/order.json runs them in that order). Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/render/gen-1.ts
// Each fixture is a program of interp.ts (its header documents every op), run in the page of tools/cm6/browser.ts
// (linux), each program in a fresh document and realm. The inputs are those the (a) run's probes
// (docs/parity/ferrum-view/oracle/cm6/render/probe-render-node.ts, probe-page-render.ts) reached, written as programs,
// plus the cases of view.imp.001 (a reused block wrapper element, render-q13) and the seeded cases below.
//
// Seed: 20261224 (rng of @harness/lib). Seeded cases: 10 attribute maps for combineAttrs, 10 pairs for attrsEq, 8
// ranks for BlockWrapper.create, 6 lists of block wrapper ranges for BlockWrapper.set with sort.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: empty attribute maps (combine, attrsEq, updateAttrs), no theme, an empty theme spec, an empty
//     BlockWrapper.set, no block wrapper source, no content or editor attribute source, a gutter with no class;
//   single element / many: one theme and two (one dark), one to five attribute sources, one to five wrappers, 74 base
//     theme rules;
//   equal and duplicate elements, the same object reused: the same attribute object on both sides of attrsEq, noAttrs
//     shared by two wrappers, two equal wrappers over one range, an eq-equal widget replacing a widget, the same
//     lineWrapping value read twice, the same styleModule array across a selection-only update;
//   adjacent, overlapping, nested: overlapping marks split into several elements, nested wrappers by rank and by
//     source, wrappers starting at the same position, unsorted wrapper ranges with and without sort;
//   boundaries: a wrapper ending exactly at a line start, a zero-length wrapper at a line start and one holding no
//     line start, a wrapper starting under the gap above the viewport and one starting at the first drawn line, ranks
//     0, 100 and beyond, mapping an insertion at a range's from and at its to, a deletion covering it;
//   consumer and extreme values: Prec.highest and Prec.lowest sources, rank -Infinity, Infinity, NaN, -0, 50.5,
//     tabSize 8, a theme {dark: true}, a 3000-line document;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the position-bearing cases (wrapper mapping, the lines a
//     wrapper takes, widget coordinates, widget preservation across edits, the viewport cases) in an ASCII and an
//     astral document, and the lines a wrapper takes in CRLF, lone CR and U+2028 documents; selector text with
//     non-ASCII and astral characters;
//   100 times the typical size: the 3000-line documents of the partial-wrapper and viewport cases.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/render.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const SEED = 20261224
const R = rng(SEED)
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "render") ITEM[r.id] = r.item_id }
const V = (...xs: string[]) => xs.map(x => "view." + x)

// --- program builders
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => e.op == "map" ? {op: "let", value: e, as} : {...e, as}
const L = (as = "log") => st(as, op("list", {of: []}))
const adv = (ms = 100) => op("clock.advance", {ms})
const rec = (o: any) => op("record", {of: o})
const lst = (xs: any[]) => op("list", {of: xs})
const take = (log = "log") => op("log.take", {of: $(log)})
const cap = (e: any) => op("capture", {do: e})
const mount = (doc: any, extensions: any[] = [], as = "v") => [st(as, op("view.mount", {doc, extensions})), adv()]
const dispatch = (spec: any, view = "v") => op("view.dispatch", {view: $(view), spec})
const attrs = (which: "editor" | "content", view = "v") => op("view.attrs", {view: $(view), which})
const html = (view = "v") => op("view.html", {view: $(view)})
const destroy = (view = "v") => op("view.destroy", {view: $(view)})
const sfacet = (state: any, facet: string) => op("state.facet", {state, facet})
const ifacet = (state: any, facet: string) => op("state.internalFacet", {state, facet})
const state = (extensions: any[], doc?: any) => op("state.create", doc === undefined ? {extensions} : {doc, extensions})
const rules = (of: any) => op("modules.rules", {of})
const ext = (facet: string, value: any) => op("ext.facet", {facet, value})
const prec = (level: string, e: any) => op("ext.prec", {level, ext: e})
const wcreate = (spec: any) => op("wrapper.create", {spec})
const wrange = (w: any, from: any, to?: any) => op("wrapper.range", to === undefined ? {of: w, from} : {of: w, from, to})
const wset = (ranges: any[], sort?: boolean) => op("wrapper.set", sort === undefined ? {of: ranges} : {of: ranges, sort})
const dr = (d: any, from: any, to?: any) => op("deco.range", to === undefined ? {of: d, from} : {of: d, from, to})
const widget = (cls: string, name: string, extra: any = {}) => op("widget.make", {log: $("log"), cls, name, ...extra})
const lines = (count: number, text?: string) => op("lines", text === undefined ? {count} : {count, text})
/** A program whose out names each step's variable but those starting with "_": steps given as [name, expr] pairs. */
const named = (pairs: [string, any][]) => ({steps: pairs.map(([n, e]) => st(n, e)), out: Object.fromEntries(pairs.filter(([n]) => !n.startsWith("_")).map(([n]) => [n, $(n)]))})

const ASTRAL = "\u{1D400}"

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "render"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES)
  let n = 0
  /** A program: steps and out, or a bare expression (when `out` is undefined and steps is an op). */
  const F = (behaviors: string[], name: string, steps: any, out?: any, extra: any = {}) => {
    const input = out === undefined ? {...steps, case: name, ...extra, engine} : {steps, out, case: name, ...extra, engine}
    n++
    write(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000))
  }
  const P = (behaviors: string[], name: string, pairs: [string, any][], extra: any = {}) => { const p = named(pairs); F(behaviors, name, p.steps, p.out, extra) }

  // ======== attributes.ts: combineAttrs (attrs.combine on a fresh target built with `record`)
  const combineCase = (bs: string[], name: string, source: any, target: any, extra: any = {}) =>
    F(bs, name, [st("t", rec(target)), st("r", op("attrs.combine", {source, target: $("t")})), st("same", op("same", {a: $("r"), b: $("t")})),
      st("keys", op("attrs.shape", {of: $("r")}))], {result: $("r"), sameTarget: $("same"), shape: $("keys")}, extra)
  combineCase(V("combineAttrs.B1"), "combine.keyOrder.integerKeysFirst", {b: "1", "2": "x", "1": "y", class: "c"}, {})
  F(V("combineAttrs.B1"), "combine.inheritedSourceKey",
    [st("s", op("obj.withProto", {proto: {inh: "v"}, own: {own: "o"}})), st("t", rec({})), st("r", op("attrs.combine", {source: $("s"), target: $("t")})),
     st("same", op("same", {a: $("r"), b: $("t")}))], {result: $("r"), sameTarget: $("same")})
  combineCase(V("combineAttrs.B2"), "combine.class.both", {class: "a"}, {class: "b"})
  combineCase(V("combineAttrs.B2"), "combine.class.targetMissing", {class: "a"}, {})
  combineCase(V("combineAttrs.B2"), "combine.class.targetEmpty", {class: "a"}, {class: ""})
  combineCase(V("combineAttrs.B2"), "combine.class.sourceEmpty", {class: ""}, {class: "b"})
  combineCase(V("combineAttrs.B2"), "combine.classCaseSensitive", {Class: "a"}, {class: "b"})
  combineCase(V("combineAttrs.B2"), "combine.class.nonAscii", {class: "é " + ASTRAL}, {class: "b"}, {variant: "astral"})
  combineCase(V("combineAttrs.B3"), "combine.style.both", {style: "color: red"}, {style: "top: 0"})
  combineCase(V("combineAttrs.B3"), "combine.style.targetMissing", {style: "color: red"}, {title: "t"})
  combineCase(V("combineAttrs.B3"), "combine.style.targetEmpty", {style: "color: red"}, {style: ""})
  combineCase(V("combineAttrs.B4"), "combine.other.overwrite", {title: "new", lang: "nl"}, {title: "old", id: "x"})
  F(V("combineAttrs.B4"), "combine.sequence",
    [st("t", rec({class: "cm-content", style: "tab-size: 4"})),
     op("attrs.combine", {source: {class: "low", style: "a: 1", "data-x": "low"}, target: $("t")}),
     st("r", op("attrs.combine", {source: {class: "high", style: "b: 2", "data-x": "high"}, target: $("t")}))], {result: $("r")})
  // seeded: random maps over a few names, class and style among them
  const NAMES = ["class", "style", "title", "data-a", "2", "1"], VALUES = ["", "x", "y z", "color: red", "é", ASTRAL]
  const randMap = () => { const m: any = {}; for (const k of NAMES) if (R.chance(0.45)) m[k] = R.pick(VALUES); return m }
  for (let i = 0; i < 10; i++) combineCase(V("combineAttrs.B1", "combineAttrs.B2", "combineAttrs.B3", "combineAttrs.B4"), `combine.seeded.${i}`, randMap(), randMap(), {seed: SEED})

  // ======== attributes.ts: noAttrs and attrsEq
  F(V("noAttrs.B1"), "noAttrs.shared",
    [st("na", op("attrs.noAttrs")), st("shape", op("attrs.shape", {of: $("na")})),
     st("w1", op("wrapper.fields", {of: wcreate({tagName: "section"})})), st("w2", op("wrapper.fields", {of: wcreate({tagName: "div"})})),
     st("a1", op("item", {of: $("w1"), index: "attributes"})), st("a2", op("item", {of: $("w2"), index: "attributes"})),
     st("wrapperShared", op("all", {of: [op("same", {a: $("a1"), b: $("a2")}), op("same", {a: $("a1"), b: $("na")})]})),
     st("m", op("deco.fields", {of: op("deco.mark", {spec: {}})})), st("markShared", op("same", {a: op("item", {of: $("m"), index: "attrs"}), b: $("na")})),
     st("eqNull", op("attrs.eq", {a: null, b: $("na")}))],
    {shape: $("shape"), wrapperShared: $("wrapperShared"), markShared: $("markShared"), eqNull: $("eqNull")})
  F(V("attrsEq.B1"), "attrsEq.sameObject",
    [st("na", op("attrs.noAttrs")), st("x", rec({a: "1"})), st("same", op("attrs.eq", {a: $("na"), b: $("na")})), st("sameMap", op("attrs.eq", {a: $("x"), b: $("x")})),
     st("nullNull", op("attrs.eq", {a: null, b: null})), st("nullUndefined", op("attrs.eq", {a: null, b: {js_undefined: true}}))],
    {same: $("same"), sameMap: $("sameMap"), nullNull: $("nullNull"), nullUndefined: $("nullUndefined")})
  F(V("attrsEq.B2"), "attrsEq.nullSide",
    [st("na", op("attrs.noAttrs")), st("nullEmpty", op("attrs.eq", {a: null, b: {}})), st("emptyNull", op("attrs.eq", {a: {}, b: null})),
     st("nullNoAttrs", op("attrs.eq", {a: null, b: $("na")})), st("nullVsNonEmpty", op("attrs.eq", {a: null, b: {a: "1"}})),
     st("nonEmptyVsUndefined", op("attrs.eq", {a: {a: "1"}, b: {js_undefined: true}}))],
    {nullEmpty: $("nullEmpty"), emptyNull: $("emptyNull"), nullNoAttrs: $("nullNoAttrs"), nullVsNonEmpty: $("nullVsNonEmpty"), nonEmptyVsUndefined: $("nonEmptyVsUndefined")})
  const eqPairs: [string, any, any][] = [["emptyEmpty", {}, {}], ["equalContent", {a: "1", b: "2"}, {b: "2", a: "1"}], ["differentValue", {a: "1"}, {a: "2"}],
    ["extraKeyB", {a: "1"}, {a: "1", b: "2"}], ["extraKeyA", {a: "1", b: "2"}, {a: "1"}], ["sameCountDifferentKeys", {a: "1"}, {b: "1"}],
    ["emptyStringValue", {a: ""}, {a: ""}], ["valueStrict", {a: "1"}, {a: 1}], ["astralValue", {a: ASTRAL}, {a: ASTRAL}]]
  F(V("attrsEq.B3", "attrsEq.B5"), "attrsEq.content",
    [...eqPairs.map(([nm, a, b2]) => st(nm, op("attrs.eq", {a, b: b2}))),
     st("inheritedIgnored", op("attrs.eq", {a: {}, b: op("obj.withProto", {proto: {a: "1"}, own: {}})}))],
    Object.fromEntries([...eqPairs.map(([nm]) => [nm, $(nm)]), ["inheritedIgnored", $("inheritedIgnored")]]))
  const ignPairs: [string, any, any][] = [["bothHave", {a: "1", c: "x"}, {a: "1", c: "y"}], ["onlyAHas", {a: "1", c: "x"}, {a: "1"}],
    ["onlyBHas", {a: "1"}, {a: "1", c: "y"}], ["neither", {a: "1"}, {a: "2"}], ["neitherEqual", {a: "1"}, {a: "1"}], ["countMismatch", {c: "1"}, {d: "1"}]]
  F(V("attrsEq.B4"), "attrsEq.ignore", ignPairs.map(([nm, a, b2]) => st(nm, op("attrs.eq", {a, b: b2, ignore: "c"}))),
    Object.fromEntries(ignPairs.map(([nm]) => [nm, $(nm)])))
  for (let i = 0; i < 10; i++) {
    const a = randMap(), b2 = R.chance(0.4) ? {...a} : randMap()
    F(V("attrsEq.B1", "attrsEq.B2", "attrsEq.B3", "attrsEq.B5"), `attrsEq.seeded.${i}`, [st("r", op("attrs.eq", {a, b: b2}))], {eq: $("r")}, {seed: SEED})
  }

  // ======== attributes.ts: updateAttrs on a detached element
  {
    const up = (nm: string, prev: any, at: any): [string, any][] => [[nm, op("attrs.update", {el: $("el"), prev, attrs: at})], [nm + "Dom", op("dom.attrs", {of: $("el")})]]
    const steps: any[] = [st("el", op("dom.make", {tag: "div"}))]
    const pairs: [string, any][] = [
      ...up("first", null, {a: "1", style: "color: red", class: "x"}),
      ...up("equal", {a: "1", style: "color: red", class: "x"}, {a: "1", style: "color: red", class: "x"}),
      ...up("looseEqual", {a: "1"}, {a: 1}),
      ...up("remove", {a: "1", style: "color: red", class: "x"}, {a: "1", d: "4"}),
      ...up("inheritedKept", {a: "1", d: "4"}, op("obj.withProto", {proto: {d: "4"}, own: {a: "1"}})),
      ...up("styleNormalized", {a: "1", d: "4"}, {a: "1", d: "4", style: "tab-size: 4;color: red;top: 0"}),
      ...up("toNull", {a: "1", d: "4", style: "tab-size: 4;color: red;top: 0"}, null),
      ...up("bothNull", null, null),
    ]
    F(V("updateAttrs.B1", "updateAttrs.B2", "updateAttrs.B3"), "updateAttrs.sequence", [...steps, ...pairs.map(([nm, e]) => st(nm, e))],
      Object.fromEntries(pairs.map(([nm]) => [nm, $(nm)])))
  }
  // throw row 4 (attributes.ts:49): uncaught from updateAttrs, from the constructor, and captured from updates
  F(V("updateAttrs.B3"), "updateAttrs.invalidName", op("attrs.update", {el: op("dom.make", {tag: "div"}), prev: null, attrs: {"a b": "1"}}))
  F(V("EditorView.updateAttrs.B4"), "attrs.invalidName.construct", op("view.mount", {doc: "abc", extensions: [ext("contentAttributes", {"a b": "1"})]}))
  F(V("EditorView.updateAttrs.B4", "updateAttrs.B3"), "attrs.invalidName.update",
    [st("c", op("compartment.make")), ...mount("abc", [op("compartment.of", {comp: $("c"), ext: []})]),
     st("update", cap(dispatch(rec({effects: op("effect.reconfigure", {comp: $("c"), ext: ext("editorAttributes", {"a b": "1"})})})))),
     st("nextUpdate", cap(dispatch({selection: {anchor: 0}}))), st("model", op("view.attrsModel", {view: $("v")})),
     st("digitFirst", cap(op("block", {steps: [st("w", op("view.mount", {doc: "x", extensions: [ext("editorAttributes", {"1x": "1"})]})), st("wa", attrs("editor", "w")), destroy("w")], result: "wa"})))],
    {update: $("update"), nextUpdate: $("nextUpdate"), model: $("model"), digitFirst: $("digitFirst")})

  // ======== theme classes, editor and content attributes
  P(V("EditorView.themeClasses.B1", "EditorView.themeClasses.B2", "EditorView.updateAttrs.B1", "EditorView.updateAttrs.B2"), "T.default",
    [["ids", op("theme.ids")], ["counterAtStart", op("theme.counter")], ["_v", op("view.mount", {doc: "abc\ndef"})], ["_tick", adv()],
     ["themeClasses", op("view.themeClasses", {view: $("_v")})], ["editor", attrs("editor", "_v")], ["content", attrs("content", "_v")], ["model", op("view.attrsModel", {view: $("_v")})]])
  P(V("EditorView.themeClasses.B2", "EditorView^theme.B1"), "T.names",
    [["counterAtStart", op("theme.counter")], ["_t1", op("ext.theme", {spec: {".x": {color: "red"}}})], ["_t2", op("ext.theme", {spec: {".x": {color: "red"}}})],
     ["_s", state([$("_t1"), $("_t2")])], ["themeFacet", ifacet($("_s"), "theme")], ["counterAfter", op("theme.counter")]])
  F(V("EditorView.updateAttrs.B1"), "T.focus",
    [...mount("abc\ndef"), st("hasFocus0", op("view.hasFocus", {view: $("v")})), st("class0", attrs("editor")),
     op("view.focus", {view: $("v")}), adv(), st("hasFocus1", op("view.hasFocus", {view: $("v")})), st("class1", attrs("editor")),
     op("view.blur", {view: $("v")}), adv(), st("hasFocus2", op("view.hasFocus", {view: $("v")})), st("class2", attrs("editor"))],
    {before: [$("hasFocus0"), $("class0")], focused: [$("hasFocus1"), $("class1")], blurred: [$("hasFocus2"), $("class2")]})
  F(V("EditorView.themeClasses.B1", "EditorView^editorAttributes.B1", "EditorView^darkTheme.B1"), "T.themes",
    [st("t1", op("ext.theme", {spec: {".x": {color: "red"}}})), st("t2", op("ext.theme", {spec: {".y": {color: "red"}}, options: {dark: true}})),
     ...mount("abc\ndef", [$("t1"), $("t2"), ext("editorAttributes", {class: "something"})]),
     st("themeClasses", op("view.themeClasses", {view: $("v")})), st("editor", attrs("editor"))], {themeClasses: $("themeClasses"), editor: $("editor")})
  F(V("EditorView^editorAttributes.B1", "EditorView.editorAttrs.B1", "attrsFromFacet.B1"), "T.noThemeEditorClass",
    [...mount("abc\ndef", [ext("editorAttributes", {class: "x", style: "height: 50px"}), ext("editorAttributes", {style: "color: red"})]),
     st("model", op("view.attrsModel", {view: $("v")})), st("editor", attrs("editor"))], {model: $("model"), editor: $("editor")})
  F(V("EditorView.updateAttrs.B2", "EditorView.updateAttrs.B3", "EditorView^lineWrapping.B1"), "A.readOnly",
    [...mount("abc\ndef", [op("ext.readOnly"), op("ext.editable", {value: false}), op("ext.tabSize", {size: 8}), op("ext.lineWrapping")]),
     st("content", attrs("content")), st("model", op("view.attrsModel", {view: $("v")}))], {content: $("content"), model: $("model")})
  F(V("EditorView.updateAttrs.B3"), "A.readOnlyAlone",
    [...mount("abc", [op("ext.readOnly")]), st("content", attrs("content"))], {content: $("content")})
  F(V("EditorView.updateAttrs.B4", "EditorView.update.render.B1"), "T.reconfigure",
    [st("c", op("compartment.make")), ...mount("abc\ndef", [op("compartment.of", {comp: $("c"), ext: []})]),
     st("before", attrs("editor")), st("measure0", op("view.measureScheduled", {view: $("v")})),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("c"), ext: op("ext.theme", {spec: {".z": {top: 0}}, options: {dark: true}})})})),
     st("after", attrs("editor")), st("measure1", op("view.measureScheduled", {view: $("v")})), st("must1", op("view.mustMeasure", {view: $("v")})), adv(),
     dispatch({selection: {anchor: 1}}), st("measure2", op("view.measureScheduled", {view: $("v")})), st("must2", op("view.mustMeasure", {view: $("v")})),
     st("model", op("view.attrsModel", {view: $("v")}))],
    {before: $("before"), measureAfterSettle: $("measure0"), after: $("after"), themeMeasure: $("measure1"), themeMustMeasure: $("must1"),
     selectionMeasure: $("measure2"), selectionMustMeasure: $("must2"), model: $("model")})
  F(V("EditorView.update.render.B1", "EditorView.updateAttrs.B4"), "T.editorClassNoTheme",
    [st("c", op("compartment.make")), ...mount("abc\ndef", [op("compartment.of", {comp: $("c"), ext: []})]),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("c"), ext: ext("editorAttributes", {class: "plain"})})})),
     st("measure", op("view.measureScheduled", {view: $("v")})), st("must", op("view.mustMeasure", {view: $("v")})), st("editor", attrs("editor")), adv(),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("c"), ext: op("ext.internalFacet", {facet: "theme", value: "th"})})})),
     st("measureTheme", op("view.measureScheduled", {view: $("v")})), st("mustTheme", op("view.mustMeasure", {view: $("v")})), st("editorTheme", attrs("editor"))],
    {editorClassOnly: [$("measure"), $("must"), $("editor")], themeFacetOnly: [$("measureTheme"), $("mustTheme"), $("editorTheme")]})
  F(V("EditorView.updateAttrs.B5", "attrsFromFacet.B2", "EditorView.updateAttrs.B4", "updateAttrs.B1", "updateAttrs.B2"), "A.dynamic",
    [L(), st("c", op("compartment.make")),
     ...mount("abc\ndef", [op("compartment.of", {comp: $("c"), ext: ext("contentAttributes", {"data-a": "1", style: "color: red"})}),
       op("ext.attrsFn", {facet: "contentAttributes", log: $("log"), name: "fn", returns: "lines"})]),
     st("initialCalls", take()), st("measure0", op("view.measureScheduled", {view: $("v")})),
     dispatch({selection: {anchor: 1}}), st("selCalls", take()), st("selMeasure", op("view.measureScheduled", {view: $("v")})), adv(),
     dispatch({changes: {from: 0, insert: "Q\n"}}), st("afterDoc", attrs("content")), adv(),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("c"), ext: []})})), st("afterRemove", attrs("content")),
     st("removeMeasure", op("view.measureScheduled", {view: $("v")})), st("calls", take())],
    {initialCalls: $("initialCalls"), measureAfterSettle: $("measure0"), selCalls: $("selCalls"), selMeasure: $("selMeasure"), afterDoc: $("afterDoc"),
     afterRemove: $("afterRemove"), removeMeasure: $("removeMeasure"), laterCalls: $("calls")})
  F(V("attrsFromFacet.B1", "attrsFromFacet.B2", "EditorView^contentAttributes.B1"), "A.precedence",
    [L(), ...mount("abc\ndef", [
      ext("contentAttributes", {"data-x": "x", class: "c1", style: "color: red"}),
      ext("contentAttributes", {"data-x": "y", class: "c2"}),
      prec("highest", ext("contentAttributes", {"data-x": "z", class: "c3", style: "top: 0"})),
      prec("lowest", ext("contentAttributes", {role: "presentation", contenteditable: "plaintext-only"})),
      op("ext.attrsFn", {facet: "contentAttributes", log: $("log"), name: "null", returns: "null"})]),
     st("dom", attrs("content")), st("model", op("view.attrsModel", {view: $("v")})), st("calls", take())],
    {dom: $("dom"), model: $("model"), calls: $("calls")})
  F(V("attrsFromFacet.B1"), "A.editorPrecedence",
    [...mount("abc", [ext("editorAttributes", {class: "e1", title: "t1"}), prec("high", ext("editorAttributes", {class: "e2", title: "t2"})),
      ext("editorAttributes", {class: "cm-editor-x", title: "t3", style: "color: red"})]),
     st("dom", attrs("editor")), st("model", op("view.attrsModel", {view: $("v")}))], {dom: $("dom"), model: $("model")})

  // ======== style modules
  F(V("EditorView.mountStyles.B1", "EditorView^styleModule.B1", "EditorView^baseTheme.B1"), "S.order",
    [st("A", op("ext.theme", {spec: {".order-A": {top: "1px"}}})), st("B", op("ext.baseTheme", {spec: {".order-B": {top: "2px"}}})),
     st("C", prec("highest", op("ext.theme", {spec: {".order-C": {top: "3px"}}}))), st("D", op("ext.baseTheme", {spec: {".order-D": {top: "4px"}}})),
     ...mount("abc", [$("A"), $("B"), $("C"), $("D")]),
     st("rank", op("styles.rank", {keys: ["cm-scroller", "order-A", "order-B", "order-C", "order-D"]})),
     st("facet", rules(sfacet(state([$("A"), $("B"), $("C"), $("D")]), "styleModule")))], {rank: $("rank"), facetRules: $("facet")})
  F(V("EditorView.mountStyles.B2"), "S.nonce",
    [...mount("abc"), st("first", op("styles.nonces")), destroy(), ...mount("abc", [op("ext.cspNonce", {value: "n1"})], "v2"), st("second", op("styles.nonces"))],
    {first: $("first"), second: $("second")})
  F(V("EditorView.mountStyles.B3"), "S.mountCalls",
    [st("mounts", op("styles.watch")), st("c", op("compartment.make")), st("c2", op("compartment.make")),
     ...mount("abc\ndef", [op("compartment.of", {comp: $("c"), ext: []}), op("compartment.of", {comp: $("c2"), ext: []})]),
     st("construct", take("mounts")),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("c"), ext: op("ext.theme", {spec: {".z": {top: 0}}, options: {dark: true}})})})),
     st("reconfigure", take("mounts")), adv(), dispatch({selection: {anchor: 1}}), st("selectionOnly", take("mounts")),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("c2"), ext: ext("editorAttributes", {class: "q"})})})), st("noStyleChange", take("mounts")),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("c"), ext: []})})), st("themeRemoved", take("mounts")),
     op("view.setState", {view: $("v"), state: state([], "x")}), st("setState", take("mounts")),
     op("view.setRoot", {view: $("v")}), st("setRootSame", take("mounts"))],
    {construct: $("construct"), reconfigure: $("reconfigure"), selectionOnly: $("selectionOnly"), noStyleChange: $("noStyleChange"), themeRemoved: $("themeRemoved"), setState: $("setState"), setRootSame: $("setRootSame")})
  P(V("EditorView^styleModule.B1"), "styleModule.facet",
    [["same", op("facet.same", {facet: "styleModule"})], ["none", op("count", {of: sfacet(state([]), "styleModule")})],
     ["order", rules(sfacet(state([op("ext.theme", {spec: {".z": {left: 0}}}), op("ext.baseTheme", {spec: {"&light .x": {color: "red"}, ".y": {top: 0}}})]), "styleModule"))],
     ])

  // ======== theme facets, EditorView.theme and baseTheme
  P(V("EditorView^theme.B1"), "theme.call",
    [["_t1", op("ext.theme", {spec: {".x": {color: "red"}}})], ["_t2", op("ext.theme", {spec: {".x": {color: "red"}}, options: {dark: true}})],
     ["_t3", op("ext.theme", {spec: {}, options: {dark: false}})],
     ["len1", op("count", {of: $("_t1")})], ["len2", op("count", {of: $("_t2")})], ["len3", op("count", {of: $("_t3")})],
     ["_s", state([$("_t1"), $("_t2")])], ["themeFacet", ifacet($("_s"), "theme")], ["dark", sfacet($("_s"), "darkTheme")],
     ["rules", rules(sfacet($("_s"), "styleModule"))], ["emptySpecRules", rules(sfacet(state([$("_t3")]), "styleModule"))],
     ["lightFacetAlone", sfacet(state([$("_t1")]), "darkTheme")]])
  F(V("EditorView^theme.B2", "buildTheme.B3", "buildTheme.B5"), "theme.throws",
    [st("counter0", op("theme.counter")), st("light", cap(op("ext.theme", {spec: {"&light .x": {color: "red"}}}))),
     st("counter1", op("theme.counter")), st("nested", cap(op("ext.theme", {spec: {".x": {".y": {color: "red"}}}}))), st("counter2", op("theme.counter"))],
    {counter0: $("counter0"), light: $("light"), counter1: $("counter1"), nested: $("nested"), counter2: $("counter2")})
  // throw row 1 uncaught (theme.ts:17), through EditorView.theme
  F(V("EditorView^theme.B2", "buildTheme.B3"), "theme.throwsUncaught", op("ext.theme", {spec: {"&dark .x": {color: "red"}}}))
  P(V("theme.B1"), "theme.combine",
    [["none", ifacet(state([]), "theme")], ["two", ifacet(state([op("ext.internalFacet", {facet: "theme", value: "a"}), op("ext.internalFacet", {facet: "theme", value: "b"})]), "theme")],
     ["prec", ifacet(state([op("ext.internalFacet", {facet: "theme", value: "a"}), prec("highest", op("ext.internalFacet", {facet: "theme", value: "b"}))]), "theme")],
     ["emptyString", ifacet(state([op("ext.internalFacet", {facet: "theme", value: ""}), op("ext.internalFacet", {facet: "theme", value: "b"})]), "theme")]])
  P(V("EditorView^darkTheme.B1"), "darkTheme.combine",
    [["same", op("facet.same", {facet: "darkTheme"})], ["none", sfacet(state([]), "darkTheme")], ["f", sfacet(state([ext("darkTheme", false)]), "darkTheme")],
     ["ft", sfacet(state([ext("darkTheme", false), ext("darkTheme", true)]), "darkTheme")],
     ["truthyNotTrue", sfacet(state([ext("darkTheme", 1)]), "darkTheme")]])
  F(V("EditorView^darkTheme.B1", "EditorView.themeClasses.B1"), "darkTheme.view",
    [...mount("abc", [ext("darkTheme", true)]), st("themeClasses", op("view.themeClasses", {view: $("v")}))], {themeClasses: $("themeClasses")})
  P(V("EditorView^baseTheme.B1", "buildTheme.B3"), "baseTheme.call",
    [["counter0", op("theme.counter")], ["_b1", op("ext.baseTheme", {spec: {"&light .x": {color: "red"}, ".y": {top: 0}, "&dark .z": {left: 0}}})],
     ["counter1", op("theme.counter")], ["order", rules(sfacet(state([op("ext.theme", {spec: {".z": {left: 0}}}), $("_b1")]), "styleModule"))],
     ["themeFacet", ifacet(state([$("_b1")]), "theme")], ["throwsFoo", cap(op("ext.baseTheme", {spec: {"&foo": {color: "red"}}}))], ["ids", op("theme.ids")]])
  P(V("EditorView^contentAttributes.B1"), "contentAttributes.facet",
    [["same", op("facet.same", {facet: "contentAttributes"})], ["none", sfacet(state([]), "contentAttributes")],
     ["value", sfacet(state([ext("contentAttributes", {a: "1"}), prec("high", ext("contentAttributes", {b: "2"}))]), "contentAttributes")]])
  P(V("EditorView^editorAttributes.B1"), "editorAttributes.facet",
    [["same", op("facet.same", {facet: "editorAttributes"})], ["none", sfacet(state([]), "editorAttributes")],
     ["value", sfacet(state([ext("editorAttributes", {a: "1"}), ext("editorAttributes", {b: "2"})]), "editorAttributes")]])
  P(V("EditorView^lineWrapping.B1"), "lineWrapping.value",
    [["sameObject", op("same", {a: op("ext.lineWrapping"), b: op("ext.lineWrapping")})], ["facet", sfacet(state([op("ext.lineWrapping")]), "contentAttributes")]])
  F(V("EditorView^lineWrapping.B1", "attrsFromFacet.B1"), "lineWrapping.view",
    [...mount("abc", [op("ext.lineWrapping"), ext("contentAttributes", {class: "after"})]), st("content", attrs("content"))], {content: $("content")})

  // ======== buildTheme (theme.ts:12-22, through style-mod)
  const bt = (spec: any, scopes?: any) => cap(op("theme.build", scopes === undefined ? {main: ".M", spec} : {main: ".M", spec, scopes}))
  const btCases = (bs: string[], name: string, cases: [string, any, any?][], extra: any = {}) =>
    F(bs, name, cases.map(([nm, spec, sc]) => st(nm, bt(spec, sc))), Object.fromEntries(cases.map(([nm]) => [nm, $(nm)])), extra)
  btCases(V("buildTheme.B1"), "buildTheme.prefix", [["plain", {".x": {color: "red"}}], ["comma", {".a, .b": {color: "red"}, "&.c, .d &": {top: 0}}],
    ["commaInParens", {":is(.a, .b)": {color: "red"}}], ["spaceAround", {"  .a ,  .b  ": {color: "red"}}], ["unicodeSelector", {[".é" + ASTRAL]: {color: "red"}}]], {variant: "astral"})
  btCases(V("buildTheme.B2"), "buildTheme.amp", [["amp", {"&": {color: "red"}}], ["ampClass", {"&.cm-focused": {color: "red"}}], ["ampLater", {".a &": {color: "red"}}],
    ["twoAmps", {"& .a &": {color: "red"}}]])
  btCases(V("buildTheme.B3"), "buildTheme.scopes", [["lightNoScopes", {"&light .x": {color: "red"}}],
    ["lightScopes", {"&light .x": {color: "red"}, "&dark.cm-focused .y": {color: "blue"}}, "lightDark"], ["unknownScope", {"&foo .x": {color: "red"}}, "lightDark"],
    ["lightSuffixWord", {"&lightx .x": {color: "red"}}, "lightDark"], ["lightDash", {"&light-x": {color: "red"}}, "lightDark"], ["ampUnderscore", {"&_a": {color: "red"}}],
    ["ownScopes", {"&warm .x": {color: "red"}}, {"&warm": ".W"}]])
  btCases(V("buildTheme.B4"), "buildTheme.nested", [["nested", {".x": {color: "red", "&:hover": {color: "blue"}, top: "0"}}],
    ["nestedComma", {".x, .y": {"&:hover, &:focus": {color: "blue"}}}], ["nestedLight", {".x": {"&light": {color: "blue"}}}, "lightDark"],
    ["nestedUnderLight", {"&light .x": {"&:active": {color: "blue"}}}, "lightDark"]])
  btCases(V("buildTheme.B5"), "buildTheme.nestedNoAmp", [["nestedNoAmp", {".x": {".y": {color: "blue"}}}]])
  btCases(V("buildTheme.B6"), "buildTheme.atRules", [["media", {"@media print": {".x": {display: "none"}, "&": {color: "red"}}}],
    ["keyframes", {"@keyframes k": {"0%": {}, "50%": {opacity: 0}, "100%": {}}}], ["atNull", {"@import url(x)": null}]])
  btCases(V("buildTheme.B7"), "buildTheme.props", [["props", {".x": {fontFamily: "monospace", lineHeight: 1.4, zIndex: 0, whiteSpace_fallback: "pre-wrap", whiteSpace: "break-spaces",
    "--my-var": "1px", WebkitUserModify: "x", nothing: null, undef: {js_undefined: true}, flag: false, zero: 0, empty: ""}}]])
  btCases(V("buildTheme.B8"), "buildTheme.order", [["order", {"&": {position: "relative", "&.cm-focused": {outline: "1px"}, display: "flex"}, ".a": {top: 0}}],
    ["onlyNested", {".x": {"&.y": {color: "red"}}}], ["emptyRule", {".x": {}}], ["emptySpec", {}]])
  // throw row 1 uncaught through buildTheme itself
  F(V("buildTheme.B3"), "buildTheme.throwsUncaught", op("theme.build", {main: ".M", spec: {"&foo .x": {color: "red"}}, scopes: "lightDark"}))

  // ======== base themes and draw-selection's theme
  P(V("baseTheme.B1", "baseTheme.B2"), "baseTheme.rules", [["ids", op("theme.ids")], ["rules", op("theme.baseRules")]])
  P(V("tooltipBaseTheme.render.B1"), "tooltip.baseTheme.rules",
    [["fromTooltips", rules(sfacet(state([op("ext.tooltips")]), "styleModule"))], ["fromShowTooltip", rules(sfacet(state([op("ext.showTooltipNull")]), "styleModule"))]])
  P(V("nativeSelectionHidden.render.B1"), "nativeSelectionHidden.combine",
    [["none", ifacet(state([]), "nativeSelectionHidden")], ["f", ifacet(state([op("ext.internalFacet", {facet: "nativeSelectionHidden", value: false})]), "nativeSelectionHidden")],
     ["ft", ifacet(state([op("ext.internalFacet", {facet: "nativeSelectionHidden", value: false}), op("ext.internalFacet", {facet: "nativeSelectionHidden", value: true})]), "nativeSelectionHidden")],
     ["drawSelection", ifacet(state([op("ext.drawSelection")]), "nativeSelectionHidden")]])
  P(V("hideNativeSelection.render.B1", "selectionBg.render.B1", "EditorView.themeClasses.B2"), "drawSelection.hideNativeSelection",
    [["_s", state([op("ext.drawSelection")])], ["themeFacet", ifacet($("_s"), "theme")], ["rules", rules(sfacet($("_s"), "styleModule"))], ["ids", op("theme.ids")]])

  // ======== BlockWrapper values
  P(V("BlockWrapper.B1"), "BlockWrapper.fields", [["fields", op("wrapper.fields", {of: wcreate({tagName: "section"})})]])
  {
    const ranks: [string, any][] = [["absent", undefined], ["null", null], ["0", 0], ["100", 100], ["-5", -5], ["150", 150], ["50.5", 50.5],
      ["NaN", NaN], ["Infinity", Infinity], ["-Infinity", -Infinity], ["-0", -0]]
    P(V("BlockWrapper^create.B2", "BlockWrapperSpec.rank.B1"), "BlockWrapper.create.rank",
      ranks.map(([nm, r]) => [nm, op("item", {of: op("wrapper.fields", {of: wcreate(nm == "absent" ? {tagName: "div"} : {tagName: "div", rank: r})}), index: "rank"})]))
    for (let i = 0; i < 8; i++) {
      const r = R.pick([() => R.int(201) - 50, () => (R.int(2001) - 500) / 10, () => R.int(101), () => -R.int(10) - 1]) ()
      P(V("BlockWrapper^create.B2"), `BlockWrapper.create.rank.seeded.${i}`, [["rank", op("item", {of: op("wrapper.fields", {of: wcreate({tagName: "div", rank: r})}), index: "rank"})]], {seed: SEED})
    }
  }
  F(V("BlockWrapper^create.B1", "noAttrs.B1"), "BlockWrapper.create.fields",
    [st("at", rec({class: "x"})), st("w", op("wrapper.fields", {of: wcreate(rec({tagName: "section", attributes: $("at")}))})),
     st("givenSame", op("same", {a: op("item", {of: $("w"), index: "attributes"}), b: $("at")})),
     st("empty", op("wrapper.fields", {of: wcreate({tagName: ""})})), st("nullAttrs", op("wrapper.fields", {of: wcreate({tagName: "div", attributes: null})})),
     st("nullShared", op("same", {a: op("item", {of: $("nullAttrs"), index: "attributes"}), b: op("attrs.noAttrs")}))],
    {w: $("w"), givenSame: $("givenSame"), emptyTag: $("empty"), nullAttrs: $("nullAttrs"), nullShared: $("nullShared")})
  {
    const W = (t: string, at?: any, r?: number) => wcreate(at === undefined && r === undefined ? {tagName: t} : r === undefined ? {tagName: t, attributes: at} : at === undefined ? {tagName: t, rank: r} : {tagName: t, attributes: at, rank: r})
    F(V("BlockWrapper.eq.B1"), "BlockWrapper.eq.same", [st("a", W("section")), st("r", op("wrapper.eq", {a: $("a"), b: $("a")}))], {sameObject: $("r")})
    P(V("BlockWrapper.eq.B2", "BlockWrapperSpec.tagName.B1", "BlockWrapperSpec.attributes.B1"), "BlockWrapper.eq",
      [["sameTagNoAttrs", op("wrapper.eq", {a: W("section"), b: W("section")})], ["differentRank", op("wrapper.eq", {a: W("div", undefined, 1), b: W("div", undefined, 99)})],
       ["differentTag", op("wrapper.eq", {a: W("div"), b: W("section")})], ["tagCase", op("wrapper.eq", {a: W("div"), b: W("DIV")})],
       ["equalAttrs", op("wrapper.eq", {a: W("div", {class: "a"}), b: W("div", {class: "a"})})], ["differentAttrs", op("wrapper.eq", {a: W("div", {class: "a"}), b: W("div", {class: "b"})})],
       ["emptyVsNoAttrs", op("wrapper.eq", {a: W("div", {}), b: W("div")})], ["vsMarkDecoration", op("wrapper.eq", {a: W("span"), b: op("deco.mark", {spec: {tagName: "span"}})})]])
    const lst3 = (s: any) => op("wrapper.list", {of: s})
    P(V("BlockWrapper^set.B1"), "BlockWrapper.set",
      [["single", lst3(wset([wrange(W("a"), 2, 5)]))], ["rangeDefaultTo", lst3(wset([wrange(W("a"), 3)]))],
       ["sorted", lst3(wset([wrange(W("a"), 0, 4), wrange(W("b"), 2, 3)]))], ["unsortedSort", lst3(wset([wrange(W("a"), 2, 3), wrange(W("b"), 0, 4)], true))],
       ["sameFromOrderKept", lst3(wset([wrange(W("a"), 1, 3), wrange(W("b"), 1, 6), wrange(W("c"), 1, 2)]))],
       ["sameFromSort", lst3(wset([wrange(W("a"), 1, 3), wrange(W("b"), 1, 6), wrange(W("c"), 1, 2)], true))],
       ["empty", lst3(wset([]))], ["reversedRange", lst3(wset([wrange(W("a"), 5, 2)]))],
       ["unsortedNoSort", cap(lst3(wset([wrange(W("a"), 2, 3), wrange(W("b"), 0, 4)])))]])
    // throw row 3 uncaught (rangeset.ts:527 through BlockWrapper.set)
    F(V("BlockWrapper^set.B1"), "BlockWrapper.set.unsortedUncaught", op("wrapper.set", {of: [wrange(W("a"), 2, 3), wrange(W("b"), 0, 4)]}))
    for (let i = 0; i < 6; i++) {
      const k = 1 + R.int(5), rs: any[] = []
      for (let j = 0; j < k; j++) { const from = R.int(20), to = from + R.int(8); rs.push(wrange(W("t" + j), from, to)) }
      P(V("BlockWrapper^set.B1"), `BlockWrapper.set.seeded.${i}`, [["sorted", lst3(wset(rs, true))], ["unsorted", cap(lst3(wset(rs)))]], {seed: SEED})
    }
    // sort over ranges written on an astral document (line starts and ends), then mapped through a deletion of its
    // first astral character (text classes, Q30)
    {
      const doc = ASTRAL + ASTRAL + "\n" + ASTRAL + "b\nc", l2 = doc.indexOf("\n") + 1, l2end = doc.indexOf("\n", l2)
      P(V("BlockWrapper^set.B1"), "BlockWrapper.set.astral",
        [["_set", wset([wrange(W("a"), l2, l2end), wrange(W("b"), 0, l2 - 1)], true)], ["sorted", lst3($("_set"))],
         ["mapped", lst3(op("rangeset.map", {of: $("_set"), changes: op("changes.make", {doc, spec: {from: 0, to: ASTRAL.length}})}))]], {variant: "astral"})
    }
    // mapping through changes (non-point range with sides -1, TrackDel)
    for (const [variant, doc, ins] of [["ascii", "0123456789", "xx"], ["astral", ASTRAL + "23456789", ASTRAL]] as const) {
      P(V("BlockWrapper.B2"), `BlockWrapper.map.${variant}`,
        [["_set", wset([wrange(W("a"), 2, 5)])],
         ["deleteWhole", lst3(op("rangeset.map", {of: $("_set"), changes: op("changes.make", {doc, spec: {from: 1, to: 6}})}))],
         ["insertAtFrom", lst3(op("rangeset.map", {of: $("_set"), changes: op("changes.make", {doc, spec: {from: 2, insert: ins}})}))],
         ["insertAtTo", lst3(op("rangeset.map", {of: $("_set"), changes: op("changes.make", {doc, spec: {from: 5, insert: ins}})}))],
         ["deleteInside", lst3(op("rangeset.map", {of: $("_set"), changes: op("changes.make", {doc, spec: {from: 3, to: 4}})}))]], {variant})
    }
  }

  // ======== block wrappers as drawn
  {
    const W = (t: string, at?: any, r?: number) => wcreate(at === undefined && r === undefined ? {tagName: t} : r === undefined ? {tagName: t, attributes: at} : at === undefined ? {tagName: t, rank: r} : {tagName: t, attributes: at, rank: r})
    const wrapView = (doc: string, ranges: any[]) => mount(doc, [ext("blockWrappers", wset(ranges))])
    F(V("EditorView^blockWrappers.B2", "EditorView^blockWrappers.B3", "BlockWrapperSpec.tagName.B1", "BlockWrapperSpec.attributes.B1", "BlockWrapperSpec.rank.B1"), "W.attrs",
      [...wrapView("ab\ncd\nef", [wrange(W("section", {class: "w", "data-k": "1"}), 0, 4), wrange(W("aside", undefined, 10), 3, 3),
        wrange(W("nav", undefined, 90), 3, 3), wrange(W("main"), 6, 6), wrange(W("main"), 6, 6)]), st("html", html())], {html: $("html")})
    // the lines a wrapper takes: from <= line start <= to, in text variants
    // [variant, document, line separator facet value or null]: U+2028 is a line break only under lineSeparator
    const variants: [string, string, string | null][] = [["ascii", "a\nb\nc", null], ["astral", ASTRAL + "\n" + ASTRAL + "b\nc", null], ["CRLF", "a\r\nb\r\nc", null],
      ["lone CR", "a\rb\rc", null], ["U+2028", "a\u2028\nb\nc", null], ["U+2028 separator", "a\u2028b\u2028c", "\u2028"]]
    for (const [variant, doc, sep] of variants) {
      // the second and third line starts in UTF-16 units of the state's document (its breaks one unit each)
      const norm = sep ? doc.split(sep).join("\n") : doc.replace(/\r\n?/g, "\n"), l2 = norm.indexOf("\n") + 1, l3 = norm.indexOf("\n", l2) + 1
      const sx = sep ? [op("ext.lineSeparator", {sep})] : []
      const wv = (ranges: any[]) => mount(doc, [...sx, ext("blockWrappers", wset(ranges))])
      F(V("EditorView^blockWrappers.B2"), `W.lines.${variant}`,
        [...wv([wrange(W("section"), 0, l2)]), st("toAtLineStart", html()), destroy(),
         ...wv([wrange(W("section"), l2, l2)]), st("zeroAtLineStart", html()), destroy(),
         ...wv([wrange(W("section"), l3 - 1, l3 - 1)]), st("noLineStart", html()), destroy(),
         ...wv([wrange(W("section"), l3, norm.length)]), st("lastLine", html())],
        {toAtLineStart: $("toAtLineStart"), zeroAtLineStart: $("zeroAtLineStart"), noLineStart: $("noLineStart"), lastLine: $("lastLine")}, {variant})
    }
    F(V("EditorView^blockWrappers.B3"), "W.sources",
      [...mount("ab\ncd", [ext("blockWrappers", wset([wrange(W("a1", undefined, 100), 0, 5)])), ext("blockWrappers", wset([wrange(W("b1", undefined, 0), 0, 5)])),
        prec("lowest", ext("blockWrappers", wset([wrange(W("c1", undefined, 100), 0, 5)])))]), st("html", html())], {html: $("html")})
    F(V("EditorView^blockWrappers.B1", "EditorView^blockWrappers.B2"), "W.function",
      [L(), st("same", op("facet.same", {facet: "blockWrappers"})), st("none", sfacet(state([]), "blockWrappers")),
       ...mount("ab\ncd", [op("ext.wrappersFn", {log: $("log"), name: "wrappers", set: wset([wrange(W("section"), 3, 5)])})]),
       st("mountCalls", take()), dispatch({selection: {anchor: 1}}), st("selCalls", take()), st("html", html())],
      {same: $("same"), none: $("none"), mountCalls: $("mountCalls"), selCalls: $("selCalls"), html: $("html")})
    // partial top: a wrapper starting under the gap above the drawn range (3000 lines, editor 300px tall)
    for (const [variant, text] of [["ascii", "line "], ["astral", ASTRAL + " "]] as const) {
      const doc = Array.from({length: 3000}, (_, i) => text + i).join("\n"), from100 = doc.indexOf(text + 100 + "\n")
      for (const from of [0, from100]) {
        F(V("EditorView^blockWrappers.B4", "BlockWrapperSpec.attributes.B1"), `W.partial.${from ? "line100" : "start"}.${variant}`,
          [...mount(lines(3000, text), [ext("editorAttributes", {style: "height: 300px"}), ext("blockWrappers", wset([wrange(W("section", {class: "w"}), from, doc.length)]))]),
           st("s0", op("view.wrappers", {view: $("v"), tag: "section"})), st("e0", op("view.find", {view: $("v"), selector: "section"})),
           op("view.scrollTo", {view: $("v"), top: 30000}), adv(), st("vp1", op("view.viewport", {view: $("v")})),
           st("s1", op("view.wrappers", {view: $("v"), tag: "section"})), st("e1", op("view.find", {view: $("v"), selector: "section"})),
           op("view.scrollTo", {view: $("v"), top: 0}), adv(), st("s2", op("view.wrappers", {view: $("v"), tag: "section"})),
           st("same01", op("same", {a: $("e0"), b: $("e1")}))],
          {top: $("s0"), scrolled: [$("vp1"), $("s1")], back: $("s2"), sameElementAfterScroll: $("same01")}, {variant})
      }
      // view.imp.001: a wrapper from line 100 (partial once scrolled) is replaced by an equal wrapper from the first drawn
      // line (not partial): the tile cache gives the new tile the old element, whose class is not rewritten; then the
      // same with other attributes (no reuse), and a wrapper set from inside the last gap line (render-q13)
      for (const [nm, attrs2, delta] of [["sameAttrs", {class: "w"}, 1], ["otherAttrs", {class: "w2"}, 1], ["fromGap", {class: "w"}, -3]] as const) {
        F(V("EditorView^blockWrappers.B4", "BlockWrapperSpec.attributes.B1", "BlockWrapper.eq.B2"), `W.reuse.${nm}.${variant}`,
          [st("f", op("wrapperField.make", {init: wset([wrange(W("section", {class: "w"}), from100, doc.length)])})),
           ...mount(lines(3000, text), [op("wrapperField.ext", {of: $("f")}), ext("editorAttributes", {style: "height: 300px"})]),
           op("view.scrollTo", {view: $("v"), top: 30000}), adv(), st("vp", op("view.viewport", {view: $("v")})),
           st("s0", op("view.wrappers", {view: $("v"), tag: "section"})), st("e0", op("view.find", {view: $("v"), selector: "section"})),
           st("at", op("num.add", {a: op("item", {of: $("vp"), index: 0}), b: delta - 1})),
           dispatch(rec({effects: op("wrapperField.set", {of: $("f"), set: wset([wrange(W("section", attrs2), $("at"), doc.length)])})})), adv(),
           st("vp1", op("view.viewport", {view: $("v")})),
           st("s1", op("view.wrappers", {view: $("v"), tag: "section"})), st("e1", op("view.find", {view: $("v"), selector: "section"})),
           st("same", op("same", {a: $("e0"), b: $("e1")})),
           op("view.scrollTo", {view: $("v"), top: 0}), adv(), op("view.scrollTo", {view: $("v"), top: 30000}), adv(),
           st("vp2", op("view.viewport", {view: $("v")})), st("s2", op("view.wrappers", {view: $("v"), tag: "section"}))],
          {viewport: $("vp"), before: $("s0"), wrapperFrom: $("at"), viewportAfter: $("vp1"), after: $("s1"), sameElement: $("same"),
           viewportAfterRedraw: $("vp2"), afterRedraw: $("s2")}, {variant})
      }
      // a wrapper set from 4 units before the viewport's start while scrolled, with no wrapper drawn before (the update
      // path), then the same viewport reached again by scrolling away and back (the gap built anew): render-q14
      F(V("EditorView^blockWrappers.B4", "BlockWrapperSpec.attributes.B1"), `W.gapStart.${variant}`,
        [st("f", op("wrapperField.make", {init: wset([])})),
         ...mount(lines(3000, text), [op("wrapperField.ext", {of: $("f")}), ext("editorAttributes", {style: "height: 300px"})]),
         op("view.scrollTo", {view: $("v"), top: 30000}), adv(), op("view.scrollTo", {view: $("v"), top: 0}), adv(),
         op("view.scrollTo", {view: $("v"), top: 30000}), adv(), st("vp", op("view.viewport", {view: $("v")})),
         st("at", op("num.add", {a: op("item", {of: $("vp"), index: 0}), b: -4})),
         dispatch(rec({effects: op("wrapperField.set", {of: $("f"), set: wset([wrange(W("section", {class: "w"}), $("at"), doc.length)])})})), adv(),
         st("vp1", op("view.viewport", {view: $("v")})), st("s1", op("view.wrappers", {view: $("v"), tag: "section"})),
         op("view.scrollTo", {view: $("v"), top: 0}), adv(), op("view.scrollTo", {view: $("v"), top: 30000}), adv(),
         st("vp2", op("view.viewport", {view: $("v")})), st("s2", op("view.wrappers", {view: $("v"), tag: "section"}))],
        {viewport: $("vp"), wrapperFrom: $("at"), viewportAfterSet: $("vp1"), afterSet: $("s1"), viewportAfterScroll: $("vp2"), afterScroll: $("s2")}, {variant})
    }
  }

  // ======== mark and line decoration attributes
  F(V("MarkDecorationSpec.attributes.B2", "MarkDecorationSpec.class.B1", "MarkDecorationSpec.tagName.B1", "noAttrs.B1"), "mark.attrs",
    [st("at", rec({title: "t", class: "b"})),
     st("classOnly", op("deco.fields", {of: op("deco.mark", {spec: {class: "a"}})})),
     st("attributesOnlySame", op("same", {a: op("item", {of: op("deco.fields", {of: op("deco.mark", {spec: rec({attributes: $("at")})})}), index: "attrs"}), b: $("at")})),
     st("both", op("deco.fields", {of: op("deco.mark", {spec: rec({class: "a", attributes: $("at")})})})), st("attributesUntouched", op("let", {value: $("at")})),
     st("bothStyle", op("deco.fields", {of: op("deco.mark", {spec: {class: "a", attributes: {style: "color: red", title: "t"}}})})),
     st("emptyClassWithAttrs", op("deco.fields", {of: op("deco.mark", {spec: {class: "", attributes: {title: "t"}}})})),
     st("none", op("deco.fields", {of: op("deco.mark", {spec: {}})})), st("tagEmpty", op("deco.fields", {of: op("deco.mark", {spec: {tagName: ""}})})),
     st("tagGiven", op("deco.fields", {of: op("deco.mark", {spec: {tagName: "em"}})})),
     st("eqClassVsAttributesClass", op("deco.eq", {a: op("deco.mark", {spec: {class: "a"}}), b: op("deco.mark", {spec: {attributes: {class: "a"}}})})),
     st("eqTagDiffers", op("deco.eq", {a: op("deco.mark", {spec: {class: "a"}}), b: op("deco.mark", {spec: {class: "a", tagName: "em"}})})),
     st("eqSpanExplicit", op("deco.eq", {a: op("deco.mark", {spec: {class: "a"}}), b: op("deco.mark", {spec: {class: "a", tagName: "span"}})})),
     st("eqAttrOrder", op("deco.eq", {a: op("deco.mark", {spec: {attributes: {a: "1", b: "2"}}}), b: op("deco.mark", {spec: {attributes: {b: "2", a: "1"}}})}))],
    {classOnly: $("classOnly"), attributesOnlySame: $("attributesOnlySame"), both: $("both"), attributesUntouched: $("attributesUntouched"), bothStyle: $("bothStyle"),
     emptyClassWithAttrs: $("emptyClassWithAttrs"), none: $("none"), tagEmpty: $("tagEmpty"), tagGiven: $("tagGiven"),
     eqClassVsAttributesClass: $("eqClassVsAttributesClass"), eqTagDiffers: $("eqTagDiffers"), eqSpanExplicit: $("eqSpanExplicit"), eqAttrOrder: $("eqAttrOrder")})
  for (const [variant, doc] of [["ascii", "abc\ndef"], ["astral", ASTRAL + "bc\ndef"]] as const) {
    const off = variant == "astral" ? 1 : 0
    F(V("MarkDecorationSpec.attributes.B1", "MarkDecorationSpec.tagName.B1", "MarkDecorationSpec.attributes.B2"), `M.drawn.${variant}`,
      [...mount(doc, [op("ext.decorations", {ranges: [
        dr(op("deco.mark", {spec: {class: "a", attributes: {title: "t", class: "b"}, tagName: "em"}}), 0, 2 + off),
        dr(op("deco.mark", {spec: {attributes: {style: "color: red"}}}), 1 + off, 3 + off),
        dr(op("deco.mark", {spec: {tagName: ""}}), 4 + off, 5 + off)]})]), st("html", html())], {html: $("html")}, {variant})
  }
  P(V("LineDecorationSpec.attributes.B2", "LineDecorationSpec.class.B1"), "line.eq",
    [["same", op("deco.eq", {a: op("deco.line", {spec: {class: "a"}}), b: op("deco.line", {spec: {class: "a"}})})],
     ["classVsAttrClass", op("deco.eq", {a: op("deco.line", {spec: {class: "a"}}), b: op("deco.line", {spec: {attributes: {class: "a"}}})})],
     ["noneVsEmptyAttrs", op("deco.eq", {a: op("deco.line", {spec: {}}), b: op("deco.line", {spec: {attributes: {}}})})],
     ["emptyClassVsNone", op("deco.eq", {a: op("deco.line", {spec: {class: ""}}), b: op("deco.line", {spec: {}})})],
     ["nullClassVsNone", op("deco.eq", {a: op("deco.line", {spec: {class: null}}), b: op("deco.line", {spec: {}})})],
     ["attrsEqual", op("deco.eq", {a: op("deco.line", {spec: {attributes: {style: "a"}}}), b: op("deco.line", {spec: {attributes: {style: "a"}}})})],
     ["attrsDiffer", op("deco.eq", {a: op("deco.line", {spec: {attributes: {style: "a"}}}), b: op("deco.line", {spec: {attributes: {style: "b"}}})})]])
  F(V("LineDecorationSpec.attributes.B1", "LineDecorationSpec.class.B1"), "L.combine",
    [...mount("abc\ndef", [op("ext.decorations", {sort: false, ranges: [
      dr(op("deco.line", {spec: {class: "a"}}), 0),
      dr(op("deco.line", {spec: {attributes: {class: "b", style: "color: red", title: "t1"}}}), 0),
      dr(op("deco.line", {spec: {class: "c", attributes: {class: "d", style: "top: 0", title: "t2"}}}), 0)]})]),
     st("sameSet", op("view.line", {view: $("v"), index: 0})), st("sameSetModel", op("view.lineTileAttrs", {view: $("v"), index: 0})),
     st("plain", op("view.line", {view: $("v"), index: 1})),
     ...mount("abc\ndef", [op("ext.decorations", {ranges: [dr(op("deco.line", {spec: {class: "lo"}}), 0)]}),
       prec("high", op("ext.decorations", {ranges: [dr(op("deco.line", {spec: {class: "hi"}}), 0)]}))], "v2"),
     st("twoSources", op("view.line", {view: $("v2"), index: 0}))],
    {sameSet: $("sameSet"), sameSetModel: $("sameSetModel"), plain: $("plain"), twoSources: $("twoSources")})
  F(V("LineDecorationSpec.class.B1"), "L.switchClassForm",
    [st("f", op("decoField.make", {init: [dr(op("deco.line", {spec: {class: "a"}}), 0)]})), ...mount("abc", [op("decoField.ext", {of: $("f")})]),
     st("e0", op("view.find", {view: $("v"), selector: ".cm-line"})), st("a0", op("view.line", {view: $("v"), index: 0})),
     dispatch(rec({effects: op("decoField.set", {of: $("f"), ranges: [dr(op("deco.line", {spec: {attributes: {class: "a"}}}), 0)]})})),
     st("a1", op("view.line", {view: $("v"), index: 0})), st("e1", op("view.find", {view: $("v"), selector: ".cm-line"})), st("same", op("same", {a: $("e0"), b: $("e1")}))],
    {before: $("a0"), after: $("a1"), sameLineElement: $("same")})

  // ======== gutter, layer and dialog classes
  F(V("GutterMarker.elementClass.B1", "GutterConfig.class.B1"), "G.classes",
    [...mount("abc\ndef", [op("ext.gutter", {class: "g1", first: "m1", others: ""}), op("ext.gutter", {class: ""}), op("ext.gutter", {class: {js_undefined: true}}),
      op("ext.gutter", {class: "a b", first: "x y", others: "x y", renderEmpty: true}), op("ext.gutter", {})]),
     st("gutters", op("view.gutters", {view: $("v")}))], {gutters: $("gutters")})
  for (const [nm, cls] of [["one", "my-layer"], ["empty", ""], ["none", {js_undefined: true}], ["spaced", "a b"]] as const) {
    F(V("LayerConfig.class.B1"), `Y.classes.${nm}`,
      [L(), ...mount("abc", [op("ext.exceptionSink", {log: $("log")}), op("ext.layer", {class: cls})]),
       st("layers", op("view.layers", {view: $("v")})), st("sink", take())], {layers: $("layers"), sink: $("sink")})
  }
  F(V("DialogConfig.class.B1"), "D.classes",
    [...mount("abc"), op("dialog.show", {view: $("v"), label: "L", class: "x y"}), adv(), op("dialog.show", {view: $("v"), label: "M"}), adv(),
     st("dialogs", op("view.dialogs", {view: $("v")})), st("getX", op("dialog.get", {view: $("v"), name: "x"})),
     st("getXY", op("dialog.get", {view: $("v"), name: "x y"})), st("getDialog", op("dialog.get", {view: $("v"), name: "cm-dialog"})),
     st("getNone", op("dialog.get", {view: $("v"), name: "z"}))],
    {dialogs: $("dialogs"), getX: $("getX"), getXY: $("getXY"), getDialog: $("getDialog"), getNone: $("getNone")})

  // ======== widget lifecycle: toDOM, updateDOM, coordsAt, destroy
  const wdeco = (wd: any, pos: number, side = 0) => dr(op("deco.widget", {widget: wd, side}), pos)
  const lifecycle = (bs: string[], name: string, doc: string, init: any[], steps: [string, any[]][], extra: any = {}) => {
    const s: any[] = [L(), st("f", op("decoField.make", {init})), ...mount(doc, [op("decoField.ext", {of: $("f")})]), st("init", take())]
    const out: any = {init: $("init")}
    for (const [label, ss] of steps) { s.push(...ss, adv(), st(label, take())); out[label] = $(label) }
    s.push(st("html", html()), destroy(), st("destroy", take()))
    out.html = $("html"); out.destroy = $("destroy")
    F(bs, name, s, out, extra)
  }
  const swap = (ranges: any[]) => dispatch(rec({effects: op("decoField.set", {of: $("f"), ranges})}))
  for (const [variant, doc, o] of [["ascii", "abcdef\nghijkl", 0], ["astral", ASTRAL + "cdef\n" + ASTRAL + "ijkl", 0]] as const) {
    void o
    lifecycle(V("WidgetType.toDOM.B1", "WidgetType.toDOM.B2", "WidgetType.destroy.B1", "WidgetType.destroy.B2"), `X.preserve.${variant}`, doc,
      [wdeco(widget("inline", "A"), 2), wdeco(widget("inline", "B"), 9)],
      [["editOtherLine", [dispatch({changes: {from: variant == "astral" ? 9 : 8, insert: variant == "astral" ? ASTRAL : "?"}})]],
       ["editSameLine", [dispatch({changes: {from: 0, insert: "!"}})]],
       ["editAtWidget", [dispatch({changes: {from: 3, to: 4}})]]], {variant})
  }
  lifecycle(V("WidgetType.toDOM.B2", "WidgetType.toDOM.B3", "WidgetType.destroy.B2"), "X.replaceEq", "abcdef\nghijkl",
    [wdeco(widget("inline", "A", {key: "k"}), 2)], [["swapEqInstance", [swap([wdeco(widget("inline", "A2", {key: "k"}), 2)])]]])
  lifecycle(V("WidgetType.updateDOM.B1", "WidgetType.destroy.B2"), "X.replaceUpdateTrue", "abcdef\nghijkl",
    [wdeco(widget("inline", "A"), 2)], [["swapUpdateDOMTrue", [swap([wdeco(widget("inline", "B", {accepts: true}), 2)])]]])
  lifecycle(V("WidgetType.updateDOM.B1", "WidgetType.toDOM.B1", "WidgetType.destroy.B1"), "X.replaceUpdateFalse", "abcdef\nghijkl",
    [wdeco(widget("inline", "A"), 2)], [["swapUpdateDOMFalse", [swap([wdeco(widget("inline", "B"), 2)])]]])
  lifecycle(V("WidgetType.updateDOM.B1", "WidgetType.toDOM.B1", "WidgetType.destroy.B1"), "X.replaceOtherClass", "abcdef\nghijkl",
    [wdeco(widget("inline", "A"), 2)], [["swapClass", [swap([wdeco(widget("other", "B", {accepts: true}), 2)])]]])
  lifecycle(V("WidgetType.updateDOM.B2", "WidgetType.destroy.B1", "WidgetType.destroy.B2"), "X.updateDOMOrder", "abcdef\nghijkl",
    [wdeco(widget("inline", "A"), 1), wdeco(widget("inline", "C"), 3)],
    [["swapBoth", [swap([wdeco(widget("inline", "X"), 1), wdeco(widget("inline", "Y", {accepts: true}), 3)])]]])
  lifecycle(V("WidgetType.toDOM.B2"), "X.move", "abcdef\nghijkl", [wdeco(widget("inline", "A"), 2)], [["moveToOtherLine", [swap([wdeco(widget("inline", "A"), 9)])]]])
  lifecycle(V("WidgetType.destroy.B1"), "X.delete", "abcdef\nghijkl", [wdeco(widget("inline", "A"), 2), wdeco(widget("inline", "B"), 4)],
    [["deleteRange", [dispatch({changes: {from: 1, to: 3}})]]])
  lifecycle(V("WidgetType.toDOM.B2", "WidgetType.destroy.B1"), "X.block", "abcdef\nghijkl",
    [dr(op("deco.widget", {widget: widget("block", "K"), block: true, side: 1}), 6)], [["editAbove", [dispatch({changes: {from: 0, insert: "z"}})]]])
  F(V("WidgetType.toDOM.B1", "WidgetType.destroy.B1"), "X.setState",
    [L(), st("f", op("decoField.make", {init: [wdeco(widget("inline", "A"), 2)]})), ...mount("abcdef\nghijkl", [op("decoField.ext", {of: $("f")})]), st("init", take()),
     st("f2", op("decoField.make", {init: [wdeco(widget("inline", "A"), 2)]})),
     op("view.setState", {view: $("v"), state: state([op("decoField.ext", {of: $("f2")})], "abcdef")}), adv(), st("setState", take())],
    {init: $("init"), setState: $("setState")})
  for (const [variant, text] of [["ascii", "line "], ["astral", ASTRAL + " "]] as const) {
    const doc = Array.from({length: 3000}, (_, i) => text + i).join("\n"), at = doc.indexOf(text + 20) + 2
    F(V("WidgetType.toDOM.B1", "WidgetType.toDOM.B4", "WidgetType.destroy.B1"), `X.viewport.${variant}`,
      [L(), st("f", op("decoField.make", {init: [wdeco(widget("inline", "L20"), at)]})),
       ...mount(lines(3000, text), [op("decoField.ext", {of: $("f")}), ext("editorAttributes", {style: "height: 300px"})]),
       st("init", take()), st("editable", op("view.widgetEditable", {view: $("v"), selector: "strong"})),
       op("view.scrollTo", {view: $("v"), top: 30000}), adv(), st("away", take()), st("vpAway", op("view.viewport", {view: $("v")})),
       op("view.scrollTo", {view: $("v"), top: 0}), adv(), st("back", take())],
      {init: $("init"), contentEditable: $("editable"), away: $("away"), viewportAway: $("vpAway"), back: $("back")}, {variant})
  }
  for (const [variant, doc, k] of [["ascii", "ab\ncd\nef", 0], ["astral", ASTRAL + "\ncd\nef", 0]] as const) {
    void k
    F(V("WidgetType.coordsAt.B2"), `X.coordsBlock.${variant}`,
      [L(), st("f", op("decoField.make", {init: [dr(op("deco.replace", {widget: widget("block", "BL"), block: true}), 3, 5), wdeco(widget("inline", "IN"), 7)]})),
       ...mount(doc, [op("decoField.ext", {of: $("f")})]), st("init", take()),
       st("c3p", op("view.coordsAtPos", {view: $("v"), pos: 3, side: 1})), st("c4m", op("view.coordsAtPos", {view: $("v"), pos: 4, side: -1})),
       st("c5m", op("view.coordsAtPos", {view: $("v"), pos: 5, side: -1})), st("log", take())],
      {c3p: $("c3p"), c4m: $("c4m"), c5m: $("c5m"), calls: $("log")}, {variant})
    F(V("WidgetType.coordsAt.B2"), `X.coordsBlockCustom.${variant}`,
      [L(), st("f", op("decoField.make", {init: [dr(op("deco.replace", {widget: widget("block", "BC", {coords: {left: 5, right: 6, top: 7, bottom: 8}}), block: true}), 3, 5)]})),
       ...mount(doc, [op("decoField.ext", {of: $("f")})]), st("init", take()),
       st("c4p", op("view.coordsAtPos", {view: $("v"), pos: 4, side: 1})), st("log", take())],
      {c4p: $("c4p"), calls: $("log")}, {variant})
  }
  for (const [variant, doc, d] of [["ascii", "abc\ndef", 0], ["astral", ASTRAL + "c\ndef", 0]] as const) {
    void d
    F(V("WidgetType.coordsAt.B1", "WidgetType.coordsAt.B3"), `X.coords.${variant}`,
      [L(), st("f", op("decoField.make", {init: [wdeco(widget("inline", "C", {coords: {left: 1, right: 2, top: 3, bottom: 4}}), 2), wdeco(widget("inline", "N"), 5)]})),
       ...mount(doc, [op("decoField.ext", {of: $("f")})]), st("init", take()),
       st("c2m", op("view.coordsAtPos", {view: $("v"), pos: 2, side: -1})), st("c2p", op("view.coordsAtPos", {view: $("v"), pos: 2, side: 1})),
       st("c5p", op("view.coordsAtPos", {view: $("v"), pos: 5, side: 1})), st("c5m", op("view.coordsAtPos", {view: $("v"), pos: 5, side: -1})), st("log", take())],
      {c2m: $("c2m"), c2p: $("c2p"), c5p: $("c5p"), c5m: $("c5m"), calls: $("log")}, {variant})
  }

  await b.close()
  console.log(`render gen-1: ${n} fixtures`)
}
main().catch(e => { console.error(e); process.exit(1) })
