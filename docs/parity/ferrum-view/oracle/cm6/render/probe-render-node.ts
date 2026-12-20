// render (a), part 1: the values the behaviors of raw/render-behaviors.jsonl state for the logic of theme.ts,
// attributes.ts, BlockWrapper (decoration.ts), the attribute and theme facets (extension.ts, editorview.ts statics),
// the class and attribute fields of mark and line decorations, and the base-theme data of draw-selection.ts and
// tooltip.ts, all of which runs without a document. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/render/probe-render-node.ts
// Prints one JSON line per labelled case: {case, value}.
import {EditorView, Decoration, BlockWrapper, drawSelection, tooltips, showTooltip} from "@codemirror/view"
import {EditorState, RangeSet, Prec, MapMode} from "@codemirror/state"
// not exported by the package: the same module files the package loads
import {combineAttrs, attrsEq, noAttrs} from "../../../../../../.harness/view/cm6/view/src/attributes"
import {theme, darkTheme, buildTheme, baseThemeID, baseLightID, baseDarkID, lightDarkIDs, baseTheme}
  from "../../../../../../.harness/view/cm6/view/src/theme"
import {nativeSelectionHidden, styleModule, contentAttributes, editorAttributes, blockWrappers}
  from "../../../../../../.harness/view/cm6/view/src/extension"

function out(c: string, value: any) { process.stdout.write(JSON.stringify({case: c, value}) + "\n") }
const cap = (f: () => any) => { try { return f() } catch (e: any) { return {error: e.constructor.name, message: e.message} } }
const rules = (m: any) => m.rules as string[]

// ---- combineAttrs (attributes.ts:3-10): returns the target, mutated
const comb = (s: any, t: any) => { const r = combineAttrs(s, t); return {result: {...r}, keys: Object.keys(r), sameTarget: r === t} }
out("combine.class.both", comb({class: "a"}, {class: "b"}))
out("combine.class.targetMissing", comb({class: "a"}, {}))
out("combine.class.targetEmpty", comb({class: "a"}, {class: ""}))
out("combine.class.sourceEmpty", comb({class: ""}, {class: "b"}))
out("combine.style.both", comb({style: "color: red"}, {style: "top: 0"}))
out("combine.style.targetMissing", comb({style: "color: red"}, {title: "t"}))
out("combine.style.targetEmpty", comb({style: "color: red"}, {style: ""}))
out("combine.other.overwrite", comb({title: "new", lang: "nl"}, {title: "old", id: "x"}))
out("combine.keyOrder.integerKeysFirst", comb({b: "1", "2": "x", "1": "y", class: "c"}, {}))
out("combine.inheritedSourceKey", comb(Object.assign(Object.create({inh: "v"}), {own: "o"}), {}))
out("combine.classCaseSensitive", comb({Class: "a"}, {class: "b"}))
{
  // several sources in sequence, as attrsFromFacet does from the lowest precedence to the highest
  const base: any = {class: "cm-content", style: "tab-size: 4"}
  combineAttrs({class: "low", style: "a: 1", "data-x": "low"}, base)
  combineAttrs({class: "high", style: "b: 2", "data-x": "high"}, base)
  out("combine.sequence", base)
}

// ---- attrsEq (attributes.ts:14-25)
const eqc: [string, any, any, string?][] = [
  ["sameObject", noAttrs, noAttrs], ["nullNull", null, null], ["nullUndefined", null, undefined],
  ["nullEmpty", null, {}], ["emptyNull", {}, null], ["nullNoAttrs", null, noAttrs], ["emptyEmpty", {}, {}],
  ["equalContent", {a: "1", b: "2"}, {b: "2", a: "1"}], ["differentValue", {a: "1"}, {a: "2"}],
  ["extraKeyB", {a: "1"}, {a: "1", b: "2"}], ["extraKeyA", {a: "1", b: "2"}, {a: "1"}],
  ["sameCountDifferentKeys", {a: "1"}, {b: "1"}], ["nullVsNonEmpty", null, {a: "1"}],
  ["emptyStringValue", {a: ""}, {a: ""}], ["valueStrict", {a: "1"}, {a: 1}],
  ["inheritedIgnored", {}, Object.create({a: "1"})],
  ["ignore.bothHave", {a: "1", c: "x"}, {a: "1", c: "y"}, "c"], ["ignore.onlyAHas", {a: "1", c: "x"}, {a: "1"}, "c"],
  ["ignore.onlyBHas", {a: "1"}, {a: "1", c: "y"}, "c"], ["ignore.neither", {a: "1"}, {a: "2"}, "c"],
  ["ignore.countMismatch", {c: "1"}, {d: "1"}, "c"],
]
out("attrsEq", Object.fromEntries(eqc.map(([n, a, b, i]) => [n, attrsEq(a, b, i)])))
out("noAttrs", {proto: Object.getPrototypeOf(noAttrs), keys: Object.keys(noAttrs), frozen: Object.isFrozen(noAttrs)})

// ---- BlockWrapper (decoration.ts:401-431)
{
  const ranks: [string, any][] = [["absent", undefined], ["null", null], ["0", 0], ["100", 100], ["-5", -5], ["150", 150],
    ["50.5", 50.5], ["NaN", NaN], ["Infinity", Infinity], ["-Infinity", -Infinity], ["-0", -0]]
  out("BlockWrapper.create.rank", Object.fromEntries(ranks.map(([n, r]) => {
    const w: any = BlockWrapper.create(r === undefined && n == "absent" ? {tagName: "div"} : {tagName: "div", rank: r})
    return [n, Object.is(w.rank, -0) ? "-0" : (typeof w.rank == "number" && isNaN(w.rank) ? "NaN" : w.rank)]
  })))
  const attrs = {class: "x"}
  const a: any = BlockWrapper.create({tagName: "section"}), b: any = BlockWrapper.create({tagName: "section"})
  const c: any = BlockWrapper.create({tagName: "section", attributes: attrs})
  out("BlockWrapper.create.fields", {tagName: a.tagName, noAttrsShared: a.attributes === b.attributes && a.attributes === noAttrs,
    givenAttrsSameObject: c.attributes === attrs, emptyTag: (BlockWrapper.create({tagName: ""}) as any).tagName,
    startSide: a.startSide, endSide: a.endSide, point: a.point, mapMode: a.mapMode, mapModeName: MapMode[a.mapMode] ?? a.mapMode,
    ownKeys: Object.keys(a)})
  const W = (t: string, at?: any, r?: number) => BlockWrapper.create({tagName: t, attributes: at, rank: r})
  out("BlockWrapper.eq", {
    sameObject: a.eq(a), sameTagNoAttrs: a.eq(b), differentRank: W("div", undefined, 1).eq(W("div", undefined, 99)),
    differentTag: W("div").eq(W("section")), tagCase: W("div").eq(W("DIV")), equalAttrs: W("div", {class: "a"}).eq(W("div", {class: "a"})),
    differentAttrs: W("div", {class: "a"}).eq(W("div", {class: "b"})), emptyVsNoAttrs: W("div", {}).eq(W("div")),
    vsMarkDecoration: W("span").eq(Decoration.mark({tagName: "span"}) as any)})
  // BlockWrapper.set: RangeSet.of with sort
  const s1 = BlockWrapper.set(a.range(2, 5))
  const list = (s: RangeSet<any>) => { const r: any[] = []; for (let it = s.iter(); it.value; it.next()) r.push([it.from, it.to, it.value.tagName]); return r }
  out("BlockWrapper.set", {
    single: list(s1), rangeDefaultTo: list(BlockWrapper.set(a.range(3))),
    sorted: list(BlockWrapper.set([W("a").range(0, 4), W("b").range(2, 3)])),
    unsortedNoSort: cap(() => list(BlockWrapper.set([W("a").range(2, 3), W("b").range(0, 4)]))),
    unsortedSort: list(BlockWrapper.set([W("a").range(2, 3), W("b").range(0, 4)], true)),
    sameFromOrderKept: list(BlockWrapper.set([W("a").range(1, 3), W("b").range(1, 6), W("c").range(1, 2)])),
    sameFromSort: list(BlockWrapper.set([W("a").range(1, 3), W("b").range(1, 6), W("c").range(1, 2)], true)),
    empty: list(BlockWrapper.set([])), reversedRange: cap(() => list(BlockWrapper.set(a.range(5, 2)))),
    mapDeleteWhole: list(BlockWrapper.set(a.range(2, 5)).map(EditorState.create({doc: "0123456789"}).update({changes: {from: 1, to: 6}}).changes)),
    mapInsertAtFrom: list(BlockWrapper.set(a.range(2, 5)).map(EditorState.create({doc: "0123456789"}).update({changes: {from: 2, insert: "xx"}}).changes)),
    mapInsertAtTo: list(BlockWrapper.set(a.range(2, 5)).map(EditorState.create({doc: "0123456789"}).update({changes: {from: 5, insert: "xx"}}).changes)),
  })
}

// ---- theme.ts facets and names
out("theme.combine", {none: EditorState.create().facet(theme), two: EditorState.create({extensions: [theme.of("a"), theme.of("b")]}).facet(theme),
  prec: EditorState.create({extensions: [theme.of("a"), Prec.highest(theme.of("b"))]}).facet(theme),
  emptyString: EditorState.create({extensions: [theme.of(""), theme.of("b")]}).facet(theme)})
out("darkTheme.combine", {none: EditorState.create().facet(darkTheme), f: EditorState.create({extensions: [darkTheme.of(false)]}).facet(darkTheme),
  ft: EditorState.create({extensions: [darkTheme.of(false), darkTheme.of(true)]}).facet(darkTheme),
  staticIsFacet: EditorView.darkTheme === darkTheme})
out("nativeSelectionHidden.combine", {none: EditorState.create().facet(nativeSelectionHidden),
  f: EditorState.create({extensions: [nativeSelectionHidden.of(false)]}).facet(nativeSelectionHidden),
  ft: EditorState.create({extensions: [nativeSelectionHidden.of(false), nativeSelectionHidden.of(true)]}).facet(nativeSelectionHidden),
  drawSelection: EditorState.create({extensions: [drawSelection()]}).facet(nativeSelectionHidden)})
out("ids", {baseThemeID, baseLightID, baseDarkID, lightDarkIDs, codeUnits: [...baseThemeID].map(c => c.codePointAt(0)),
  counter: (globalThis as any)[Symbol.for("ͼ")]})

// ---- buildTheme (theme.ts:12-22) through style-mod's StyleModule
const bt = (spec: any, scopes?: any) => cap(() => rules(buildTheme(".M", spec, scopes)))
out("buildTheme.amp", bt({"&": {color: "red"}}))
out("buildTheme.plain", bt({".x": {color: "red"}}))
out("buildTheme.ampClass", bt({"&.cm-focused": {color: "red"}}))
out("buildTheme.ampLater", bt({".a &": {color: "red"}}))
out("buildTheme.twoAmps", bt({"& .a &": {color: "red"}}))
out("buildTheme.light.noScopes", bt({"&light .x": {color: "red"}}))
out("buildTheme.light.scopes", bt({"&light .x": {color: "red"}, "&dark.cm-focused .y": {color: "blue"}}, lightDarkIDs))
out("buildTheme.unknownScope", bt({"&foo .x": {color: "red"}}, lightDarkIDs))
out("buildTheme.lightSuffixWord", bt({"&lightx .x": {color: "red"}}, lightDarkIDs))
out("buildTheme.lightDash", bt({"&light-x": {color: "red"}}, lightDarkIDs))
out("buildTheme.ampUnderscore", bt({"&_a": {color: "red"}}))
out("buildTheme.comma", bt({".a, .b": {color: "red"}, "&.c, .d &": {top: 0}}))
out("buildTheme.commaInParens", bt({":is(.a, .b)": {color: "red"}}))
out("buildTheme.nested", bt({".x": {color: "red", "&:hover": {color: "blue"}, top: "0"}}))
out("buildTheme.nestedComma", bt({".x, .y": {"&:hover, &:focus": {color: "blue"}}}))
out("buildTheme.nestedNoAmp", bt({".x": {".y": {color: "blue"}}}))
out("buildTheme.nestedLight", bt({".x": {"&light": {color: "blue"}}}, lightDarkIDs))
out("buildTheme.nestedUnderLight", bt({"&light .x": {"&:active": {color: "blue"}}}, lightDarkIDs))
out("buildTheme.media", bt({"@media print": {".x": {display: "none"}, "&": {color: "red"}}}))
out("buildTheme.keyframes", bt({"@keyframes k": {"0%": {}, "50%": {opacity: 0}, "100%": {}}}))
out("buildTheme.atNull", bt({"@import url(x)": null}))
out("buildTheme.props", bt({".x": {fontFamily: "monospace", lineHeight: 1.4, zIndex: 0, whiteSpace_fallback: "pre-wrap", whiteSpace: "break-spaces",
  "--my-var": "1px", WebkitUserModify: "x", nothing: null, undef: undefined, flag: false, zero: 0, empty: ""}}))
out("buildTheme.emptySpec", bt({}))
out("buildTheme.onlyNested", bt({".x": {"&.y": {color: "red"}}}))
out("buildTheme.emptyRule", bt({".x": {}}))
out("buildTheme.order", bt({"&": {position: "relative", "&.cm-focused": {outline: "1px"}, display: "flex"}, ".a": {top: 0}}))
out("buildTheme.unicodeSelector", bt({".é𝐀": {color: "red"}}))
out("buildTheme.spaceAround", bt({"  .a ,  .b  ": {color: "red"}}))

// ---- EditorView.theme / baseTheme / lineWrapping / attribute statics
{
  const t1: any = EditorView.theme({".x": {color: "red"}}), t2: any = EditorView.theme({".x": {color: "red"}}, {dark: true})
  const t3: any = EditorView.theme({}, {dark: false})
  const st = EditorState.create({extensions: [t1, t2]})
  out("EditorView.theme", {isArray: Array.isArray(t1), len1: t1.length, len2: t2.length, len3: t3.length,
    themeFacet: st.facet(theme), dark: st.facet(darkTheme), rules1: rules(st.facet(styleModule)[0]), rules2: rules(st.facet(styleModule)[1]),
    distinctNames: st.facet(theme).split(" ").length == 2 && st.facet(theme).split(" ")[0] != st.facet(theme).split(" ")[1],
    throwsLight: cap(() => EditorView.theme({"&light .x": {color: "red"}})),
    throwsNested: cap(() => EditorView.theme({".x": {".y": {color: "red"}}})),
    counterAfterThrow: (globalThis as any)[Symbol.for("ͼ")]})
  const b1: any = EditorView.baseTheme({"&light .x": {color: "red"}, ".y": {top: 0}})
  const st2 = EditorState.create({extensions: [EditorView.theme({".z": {left: 0}}), b1]})
  out("EditorView.baseTheme", {prec: b1.prec, isPrecLowest: b1.constructor.name, inner: typeof b1.inner,
    order: st2.facet(styleModule).map(rules), theme: st2.facet(theme), throwsFoo: cap(() => EditorView.baseTheme({"&foo": {color: "red"}})),
    counterUnchanged: (globalThis as any)[Symbol.for("ͼ")]})
  out("EditorView.statics", {styleModule: EditorView.styleModule === styleModule, contentAttributes: EditorView.contentAttributes === contentAttributes,
    editorAttributes: EditorView.editorAttributes === editorAttributes, blockWrappers: EditorView.blockWrappers === blockWrappers,
    lineWrappingValue: EditorState.create({extensions: EditorView.lineWrapping}).facet(contentAttributes),
    lineWrappingSameObject: EditorView.lineWrapping === EditorView.lineWrapping,
    contentAttrsFacetNoCombine: EditorState.create({extensions: [contentAttributes.of({a: "1"}), Prec.high(contentAttributes.of({b: "2"}))]}).facet(contentAttributes),
    blockWrappersNone: EditorState.create().facet(blockWrappers), styleModuleNone: EditorState.create().facet(styleModule).length})
}

// ---- base themes: theme.ts:24 (the whole rule list), tooltip.ts:401, draw-selection.ts:128-148
out("baseTheme.rules", rules(baseTheme))
{
  const tipMods = EditorState.create({extensions: [tooltips()]}).facet(styleModule)
  const showMods = EditorState.create({extensions: [showTooltip.of(null)]}).facet(styleModule)
  out("tooltip.baseTheme.rules", {fromTooltips: tipMods.map(rules), fromShowTooltip: showMods.map(rules)})
  const ds = EditorState.create({extensions: [drawSelection()]})
  out("drawSelection.hideNativeSelection", {theme: ds.facet(theme), styleModules: ds.facet(styleModule).map(rules)})
}

// ---- mark and line decoration attributes (decoration.ts:284-296, :311-315)
{
  const m = (s: any) => (Decoration.mark(s) as any)
  const attrs = {title: "t", class: "b"}
  out("mark.attrs", {classOnly: m({class: "a"}).attrs, attributesOnlySame: m({attributes: attrs}).attrs === attrs,
    both: m({class: "a", attributes: attrs}).attrs, bothKeys: Object.keys(m({class: "a", attributes: {title: "t", class: "b", style: "s"}}).attrs),
    bothStyle: m({class: "a", attributes: {style: "color: red"}}).attrs, attributesUntouched: attrs,
    emptyClassWithAttrs: m({class: "", attributes: {title: "t"}}).attrs, neitherIsNoAttrs: m({}).attrs === noAttrs,
    tagDefault: m({}).tagName, tagEmpty: m({tagName: ""}).tagName, tagGiven: m({tagName: "em"}).tagName,
    eqClassVsAttributesClass: m({class: "a"}).eq(m({attributes: {class: "a"}})),
    eqTagDiffers: m({class: "a"}).eq(m({class: "a", tagName: "em"})), eqSpanExplicit: m({class: "a"}).eq(m({class: "a", tagName: "span"}))})
  const l = (s: any) => (Decoration.line(s) as any)
  out("line.eq", {same: l({class: "a"}).eq(l({class: "a"})), classVsAttrClass: l({class: "a"}).eq(l({attributes: {class: "a"}})),
    noneVsEmptyAttrs: l({}).eq(l({attributes: {}})), emptyClassVsNone: l({class: ""}).eq(l({})), nullClassVsNone: l({class: null}).eq(l({})),
    attrsEqual: l({attributes: {style: "a"}}).eq(l({attributes: {style: "a"}})), attrsDiffer: l({attributes: {style: "a"}}).eq(l({attributes: {style: "b"}}))})
}
