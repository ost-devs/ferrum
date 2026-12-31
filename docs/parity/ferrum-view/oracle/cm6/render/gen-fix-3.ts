// Theme resolution (docs/parity/ferrum-view/cards/spec-auditor.md "theme resolution: render, layer", items 1 to 5): what
// the browser computes for the drawn pieces under cm6's mounted themes, the reference of the resolver of
// docs/parity/ferrum-view/design.md §5. Each program mounts an editor with themes and base themes, reads properties of
// its pieces with `view.computed` (and its pseudo-element and index), and records beside them what a resolver is asked
// with: the tile tree (`view.tiles`) and the attributes of the editor and the content (`view.attrs`).
//   1. winner: themes and base themes at several precedences set one property of one piece (a mark, a line, a block
//      wrapper, the content, an inline widget, the editor). W.<kind>.<piece>, the kind naming what was drawn: importance;
//      specificity and nested (`&` rules) against the order; state (:hover, :active, :focus); list, is and not (the
//      specificity a list gives); order; emission (a nested rule before its parent's declarations); pseudo (a rule of an
//      element beside one of its pseudo-element). The other pieces are read too, to show what a rule leaves alone.
//   2. em, lineHeight, lineHeightPercent, bolder, currentColor, currentColorInherited, inheritInitial, whiteSpace,
//      borderNone, noneWidth, borderFraction, notAllowed, negativeOther, inline: computed values along the chain content,
//      line (L), mark (m), mark inside it (n).
//   3. styleRules (a `style` attribute against rules), styleShorthand, styleText and styleUnclosed (how its text is read),
//      color and colorNames.
//   4. elements (each name of §5.4's default look, and q, a, abbr, x-y, which it gives none), dir, blockBidi.
//   5. media, mediaAmp (`&` directly under an at-rule), has (a list with `:has()`, outside §5.3: the reads `outside`
//      names in this file are the browser's alone).
// The editor's own values are read through .cm-scroller, by inheritance: `view.computed` finds only what is inside it.
// Under the size and place of a drawn element getComputedStyle gives layout's value, so `top`, `right`, `bottom` and
// `left` are a cascade's result only where a rule gives them a length.
//
// Of the 98 programs of item 1, those where a value read turns on each rule, that is where `Model` (below) with that one
// rule wrong gives another value than the page (in parentheses, those read on a pseudo-element):
//   importance 11 (3); a more specific selector against the order 65 (14), a nested `&` rule against its parent's
//   among them 11 (0); in a list only the selectors that match count 3 (2), the most specific of them 5 (1); `:is()`
//   counts as its list's most specific 11 (3), one that does not match included 11 (3); `:not()` 12 (3); order 22 (3),
//   of them order alone (importance and specificity change nothing) 20 (3), precedence among modules 5 (1), a nested rule
//   before its parent's declarations 8 (0); an element's rule does not set its pseudo-element 3 (3), nor the reverse
//   20 (8); `::selection` inherits from the parent's `::selection` 7 (7).
// `Model` is a resolver of design.md §5 used by this file alone: it writes nothing into a fixture but the choice of the
// behaviors a program names. The run compares 3366 values with it and lists each difference; the 62 differences are those
// of the groups lineHeightPercent, currentColorInherited, whiteSpace, noneWidth, borderFraction, negativeOther,
// styleUnclosed and blockBidi, each a question raised by this run (Q208 to Q215 of
// docs/parity/ferrum-view/questions.md). 161 values it does not compare: colors by name, and places layout gives.
//
// Pointer programs move a trusted pointer to (30, 15), over line 1's mark, press it for :active, read, release it and
// move it to (790, 590), outside the editor.
// It appends to docs/parity/ferrum-view/fixtures/render.jsonl after gen-combo.ts's F1269 (fixtureWriter(path, false), ids
// from F1270); oracle/cm6/order.json runs it last. Run from the repository root (FIX3_OUT=<file> writes a trial instead):
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/render/gen-fix-3.ts
//
// Seed: 20261231, through rng. Count: 408 (F1270 to F1677), printed at the end of the run with the count per group.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an empty `dir`; empty declarations between semicolons; a program with no rule for a piece it reads;
//   single element / many: one rule and up to five; one selector and lists of two;
//   equal and duplicate elements: two rules of one selector; a property twice in one style and in one attribute;
//   adjacent, overlapping, nested: a mark inside a mark, a mark's element inside itself, a line inside a wrapper;
//   boundaries: font weights at 1, 99, 100, 349, 350, 549, 550, 749, 750, 899, 900 for bolder and lighter, 0 and 1001 as
//     values; opacities outside 0 to 1; color channels past their range;
//   consumer and extreme values: `lineHeight` a number, `!important` in a value and `&light` as the base theme writes
//     them (mirrors/cm6/view/src/theme.ts:26, :47, :85), the wavy underline of an input method (domobserver.ts:640-652);
//     NaN and Infinity as values;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: a letter of each of the first three before the drawn ranges, in
//     turn within each group (`variant`); no value turns on a line break;
//   100 times the typical size: not reached: a value turns on the rules of one piece and its ancestors.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode, rng} from "@harness/lib"
import {buildTheme, baseTheme, baseThemeID, lightDarkIDs} from "../../../../../../.harness/view/cm6/view/src/theme"

const FIXTURES = process.env.FIX3_OUT || "docs/parity/ferrum-view/fixtures/render.jsonl"
const SEED = 20261231
const FIRST_ID = 1270
const ITEM = "view.cm6.052"

// ---- program builders
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const vw = $("v")
const adv = (ms: number) => op("clock.advance", {ms})
const R = rng(SEED)
const pick = R.pick, chance = R.chance, int = R.int
const shuffle = <T,>(xs: readonly T[]): T[] => { const a = xs.slice(); for (let i = a.length - 1; i > 0; i--) { const j = int(i + 1); [a[i], a[j]] = [a[j], a[i]] } return a }

type Read = {sel: string, prop: string, index?: number, pseudo?: string}
type Ext = {kind: "theme" | "baseTheme", spec: any, dark?: boolean, prec?: string}
type Prog = {
  name: string, group: string, exts: Ext[], reads: Read[], prefix?: string
  marks?: {spec: any, from: number, to: number}[], lines?: {spec: any, line: number}[]
  wrappers?: {spec: any, from: number, to: number}[]  // lines, from and to inclusive
  widget?: {tag: string, line: number, style?: string}
  editor?: any[], content?: any[]  // values of the attribute facets, highest precedence first
  text?: string[], focus?: boolean, pointer?: "hover" | "active", nested?: string[], outside?: string[], editable?: boolean
}
const PREFIX = ["\u{1D400}", "", "\u00e9", "", "\u{1F600}\u{1D400}"]
const turn: Record<string, number> = {}
const programs: Prog[] = []
/** Add a program; within its group the text before every drawn range is, in turn, an astral character, none, a BMP
 * letter, none, two astral characters. */
const add = (p: Prog) => { programs.push({prefix: PREFIX[(turn[p.group] = (turn[p.group] ?? -1) + 1) % PREFIX.length], ...p}) }
const readKey = (r: Read) => r.sel + (r.index ? "#" + r.index : "") + (r.pseudo ?? "") + " " + r.prop

function build(p: Prog): any {
  const pre = p.prefix ?? "", text = p.text ?? ["abcd efgh", "ijkl mnop", "qrst"]
  const docLines = text.map((t, i) => i ? t : pre + t), starts: number[] = []
  let at = 0
  for (const l of docLines) { starts.push(at); at += l.length + 1 }
  const steps: any[] = [], exts: any[] = [], ranges: any[] = []
  for (const e of p.exts) {
    const x = e.kind == "theme" ? op("ext.theme", {spec: e.spec, ...(e.dark ? {options: {dark: true}} : {})}) : op("ext.baseTheme", {spec: e.spec})
    exts.push(e.prec ? op("ext.prec", {level: e.prec, ext: x}) : x)
  }
  for (const m of p.marks ?? []) ranges.push(op("deco.range", {of: op("deco.mark", {spec: m.spec}), from: pre.length + m.from, to: pre.length + m.to}))
  for (const l of p.lines ?? []) ranges.push(op("deco.range", {of: op("deco.line", {spec: l.spec}), from: starts[l.line]}))
  if (p.widget) {
    steps.push(st("log", op("list", {of: []})))
    ranges.push(op("deco.range", {of: op("deco.widget", {widget: op("widget.make", {log: $("log"), cls: "inline", name: "w", tag: p.widget.tag, ...(p.widget.style ? {style: p.widget.style} : {})}), side: 1}), from: starts[p.widget.line] + docLines[p.widget.line].length}))
  }
  if (ranges.length) exts.push(op("ext.decorations", {ranges}))
  if (p.wrappers) exts.push(op("ext.facet", {facet: "blockWrappers", value: op("wrapper.set", {of: p.wrappers.map(w =>
    op("wrapper.range", {of: op("wrapper.create", {spec: w.spec}), from: starts[w.from], to: starts[w.to] + docLines[w.to].length})), sort: true})}))
  if (p.editable === false) exts.push(op("ext.editable", {value: false}))
  for (const a of p.editor ?? []) exts.push(op("ext.facet", {facet: "editorAttributes", value: a}))
  for (const a of p.content ?? []) exts.push(op("ext.facet", {facet: "contentAttributes", value: a}))
  steps.push(st("v", op("view.mount", {doc: docLines.join("\n"), extensions: exts})), adv(100))
  if (p.focus) steps.push(op("view.focus", {view: vw}), adv(20))
  if (p.pointer) steps.push(op("input.mouse", {type: "mouseMoved", x: 30, y: 15, button: "none"}))
  if (p.pointer == "active") steps.push(op("input.mouse", {type: "mousePressed", x: 30, y: 15}))
  const of: any = {}
  for (const r of p.reads) of[readKey(r)] = op("view.computed", {view: vw, selector: r.sel, prop: r.prop, ...(r.index ? {index: r.index} : {}), ...(r.pseudo ? {pseudo: r.pseudo} : {})})
  steps.push(st("computed", op("record", {of})), st("tiles", op("view.tiles", {view: vw})),
    st("editor", op("view.attrs", {view: vw, which: "editor"})), st("content", op("view.attrs", {view: vw, which: "content"})))
  if (p.pointer == "active") steps.push(op("input.mouse", {type: "mouseReleased", x: 30, y: 15}))
  if (p.pointer) steps.push(op("input.mouse", {type: "mouseMoved", x: 790, y: 590, button: "none"}))
  return {case: p.name, variant: !pre ? "ascii" : pre == "\u00e9" ? "bmp" : "astral", steps, out: Object.fromEntries(["computed", "tiles", "editor", "content"].map(k => [k, $(k)]))}
}

// ---- 1. The winner. A target is one drawn piece: the simple selectors that match it, those of its ancestors (nearest
// first), and the selector its values are read with.
type Target = {name: string, tag?: string, simple: string[], anc: string[], parent?: string, read: string, amp?: boolean}
const TARGETS: Target[] = [
  {name: "mark", tag: "em", simple: [".m", ".mm", "[data-k]", "[data-k=v]", "[data-k=\"v\"]"], anc: [".cm-line", ".L", ".cm-content", ".cm-scroller"], parent: ".cm-line", read: ".m"},
  {name: "line", tag: "div", simple: [".L", ".LL", ".cm-line", "[data-l]", ":first-child", ":nth-child(odd)"], anc: [".cm-content", ".cm-scroller"], read: ".L"},
  {name: "wrapper", tag: "section", simple: [".wr", ".wx", "[title]", "[title='t u']"], anc: [".cm-content", ".cm-scroller"], parent: ".cm-content", read: ".wr"},
  {name: "content", tag: "div", simple: [".cm-content", "[role=textbox]", "[aria-multiline]", ".ca"], anc: [".cm-scroller"], parent: ".cm-scroller", read: ".cm-content"},
  {name: "widget", tag: "kbd", simple: ["[contenteditable]", "[contenteditable=false]", ":not(.m)"], anc: [".cm-line", ".cm-content"], parent: ".cm-line", read: "kbd"},
  {name: "editor", tag: "div", simple: [".cm-editor", ".ea", "[data-e]", "[data-e='1']"], anc: [], read: ".cm-scroller", amp: true},
]
const HEX = "0123456789abcdef"
const color = () => "#" + Array.from({length: 6}, () => pick([...HEX])).join("")
type Prop = {js: string, css: string, val: () => string, inh?: boolean, not?: string[]}
const PROPS: Prop[] = [
  {js: "color", css: "color", val: color, inh: true}, {js: "backgroundColor", css: "background-color", val: color},
  {js: "letterSpacing", css: "letter-spacing", val: () => 1 + int(90) + "px", inh: true},
  {js: "fontWeight", css: "font-weight", val: () => String(1 + int(999)), inh: true},
  {js: "borderTopLeftRadius", css: "border-top-left-radius", val: () => 1 + int(90) + "px"},
  {js: "zIndex", css: "z-index", val: () => String(int(500) - 90)}, {js: "opacity", css: "opacity", val: () => "0." + (1 + int(99)).toString().padStart(2, "0").replace(/0$/, "1")},
  {js: "paddingLeft", css: "padding-left", val: () => 1 + int(60) + "px"},
  {js: "outlineColor", css: "outline-color", val: color},
  {js: "caretColor", css: "caret-color", val: color, inh: true},
]
const PSEUDO_PROPS: Prop[] = [PROPS[0], PROPS[1], PROPS[2], {js: "content", css: "content", val: () => `"x${int(900)}"`}]
const LEVELS = ["lowest", "low", "default", "high", "highest"]
const distinct = (p: Prop, n: number) => { const s = new Set<string>(); while (s.size < n) s.add(p.val()); return [...s] }

/** A selector of the target as a theme's key: `extra` simple selectors beyond the first, with a chance of its element
 * name and of ancestors. */
function sel(t: Target, extra: number, plain = false): string {
  const s = shuffle(t.simple).slice(0, 1 + extra), names = s.filter(x => x[0] != "["), attrs = s.filter(x => x[0] == "[")
  const c = [...names.filter(x => x[0] == "."), ...attrs, ...names.filter(x => x[0] == ":")].join("")
  if (t.amp) return "&" + c
  let r = (!plain && chance(0.25) ? pick([t.tag!, "*"]) : "") + c
  if (!plain && chance(0.4)) { const a = pick(t.anc); r = a + (a == t.parent && chance(0.5) ? " > " : " ") + r }
  return r
}
/** Rules from the weakest place to the strongest, cut into modules, as extensions of the view. */
function place(rules: [string, any][]): Ext[] {
  const mods: [string, any][][] = [[]]
  rules.forEach((r, i) => {
    const last = mods[mods.length - 1]
    if (i && (chance(0.7) || last.some(x => x[0] == r[0]))) mods.push([r]); else last.push(r)
  })
  const light = (m: [string, any][]) => m.some(([k]) => /&(light|dark)/.test(k)), ranks = mods.map(() => int(5)).sort((a, b) => a - b)
  if (light(mods[0])) ranks[0] = 0
  const strong = mods.map((m, i) => ({m, rank: ranks[i]})).reverse()
  // a random order of the extensions that keeps the order of those with one precedence
  const order = shuffle(strong), byRank: Record<number, typeof strong> = {}
  for (const s of strong) (byRank[s.rank] ??= []).push(s)
  return order.map(o => {
    const x = byRank[o.rank].shift()!, spec = Object.fromEntries(x.m)
    // a base theme sets its own precedence, the lowest (editorview.ts, `baseTheme`): one around it changes nothing
    if (light(x.m) || x.rank == 0 && chance(0.7)) return {kind: "baseTheme", spec, ...(chance(0.4) ? {prec: pick(LEVELS)} : {})} as Ext
    return {kind: "theme", spec, ...(x.rank == 2 && chance(0.6) ? {} : {prec: LEVELS[x.rank]})} as Ext
  })
}
const imp = (v: string) => v + " !important"
/** The drawn pieces of a program of item 1, all present in every one of them, so that each rule meets pieces it must
 * leave alone: a wrapper round lines 1 and 2, line 1 with classes, a mark and a mark inside it, a widget on line 2. */
const PIECES = (pointer: boolean) => ({
  marks: [{spec: {tagName: "em", class: "m mm", attributes: {"data-k": "v"}}, from: 0, to: 9}, {spec: {class: "n"}, from: pointer ? 0 : 2, to: pointer ? 9 : 6}],
  lines: [{spec: {class: "L LL", attributes: {"data-l": ""}}, line: 0}],
  wrappers: [{spec: {tagName: "section", attributes: {class: "wr wx", title: "t u"}}, from: 0, to: 1}],
  widget: {tag: "kbd", line: 1}, editor: [{class: "ea", "data-e": "1"}], content: [{class: "ca"}],
})
const NOPE = [".zz.zy.zx .zw", ".zz.zy.zx.zw", ".zz .zy .zx .zw .zv"]
type Kind = "importance" | "specificity" | "nested" | "state" | "list" | "is" | "not" | "order" | "emission" | "pseudo"
function winner(kind: Kind, t: Target, pseudo?: string) {
  const pool = pseudo == "::selection" || kind == "pseudo" ? PROPS.slice(0, 2) : pseudo ? PSEUDO_PROPS : t.amp ? PROPS.filter(p => p.inh) : PROPS
  const P = pick(pool), v = distinct(P, 5), ps = pseudo ?? "", D = (x: string, i = false) => ({[P.js]: i ? imp(x) : x})
  const rules: [string, any][] = [], nested: string[] = []
  let pointer: Prog["pointer"], focus = false
  const low = () => [sel(t, 0) + ps, D(v[4])] as [string, any]
  if (kind == "importance") {
    rules.push([sel(t, int(2)) + ps, D(v[0], true)], [sel(t, 1 + int(2)) + ps, D(v[1])])
    if (chance(0.5)) rules.splice(int(2), 0, [sel(t, 0) + ps, D(v[2], true)])
    if (chance(0.5)) rules.push([sel(t, 1) + ps, D(v[3])])
  } else if (kind == "specificity") {
    rules.push([sel(t, 2) + ps, D(v[0])], [sel(t, 0, true) + ps, D(v[1])])
    if (chance(0.5)) rules.push([(chance(0.5) && !t.amp ? t.tag! : sel(t, 0, true)) + ps, D(v[2])])
  } else if (kind == "nested") {
    const own = sel(t, 0, true), more = shuffle(t.simple.filter(x => !own.includes(x)))[0]
    if (chance(0.5)) rules.push(low())
    rules.push([own, {...D(v[0]), ["&" + more]: D(v[1])}]); nested.push(v[1])
  } else if (kind == "state") {
    const s = t.name == "content" || t.amp ? pick(["focus", "hover"]) : pick(["hover", "active"])
    if (s == "focus") focus = true; else pointer = s as any
    const own = sel(t, 0, true)
    const state = s == "focus" ? (t.amp ? own + ".cm-focused" : own + ":focus") : own + ":" + s
    if (chance(0.5) && !t.amp && !pseudo) { rules.push([own, {...D(v[0]), ["&:" + s]: D(v[1])}]); nested.push(v[1]) }
    else rules.push([state + ps, D(v[1])], [own + ps, D(v[0])])
  } else if (kind == "list") {
    if (chance(0.5)) {  // the more specific selector of the list matches nothing: the one that matches counts
      const l = [sel(t, 0, true) + ps, (t.amp ? "&" : "") + pick(NOPE) + ps]
      rules.push([sel(t, 1) + ps, D(v[0])], [shuffle(l).join(", "), D(v[1])])
    } else rules.push([shuffle([sel(t, 0, true) + ps, sel(t, 2) + ps]).join(pick([", ", ","])), D(v[0])], [sel(t, 1, true) + ps, D(v[1])])
  } else if (kind == "is" || kind == "not") {
    const own = sel(t, 0, true), arg = kind == "is" ? shuffle([pick(t.simple.filter(x => x[0] == ".").concat(t.tag!)), pick(NOPE)]).join(", ") : pick(NOPE)
    rules.push([(t.amp ? "&" : own) + `:${kind}(${arg})` + ps, D(v[0])], [sel(t, 1, true) + ps, D(v[1])])
    if (chance(0.3)) rules.push(low())
  } else if (kind == "order") {
    const n = 2 + int(2), a = shuffle(t.simple.filter(x => x[0] != ":"))
    for (let i = 0; i < n; i++) rules.push([(t.amp ? "&" : "") + a[i % a.length] + ps, D(v[i])])
    if (t.amp && chance(0.5)) rules.unshift(["&light.cm-editor", D(v[3])], ["&.cm-editor.ea", D(v[4])])
  } else if (kind == "pseudo") {  // a rule of the element beside one of its pseudo-element: neither sets the other's
    const strong = chance(0.5)
    rules.push([sel(t, strong ? 1 : 0) + ps, D(v[1])], [sel(t, strong ? 0 : 1), D(v[0])])
    if (strong) rules.reverse()
  } else {  // a nested rule of the same specificity is emitted before its parent's declarations
    const own = sel(t, 0, true)
    rules.push([own, {...D(v[0]), "&": D(v[1])}]); nested.push(v[1])
  }
  const reads: Read[] = [{sel: t.read, prop: P.css, ...(pseudo ? {pseudo} : {})}]
  const extra: Read[] = [{sel: ".m", prop: P.css}, {sel: ".n", prop: P.css}, {sel: ".L", prop: P.css}, {sel: ".cm-line", index: 1, prop: P.css}, {sel: "kbd", prop: P.css}, {sel: ".wr", prop: P.css}, {sel: ".cm-content", prop: P.css}]
  for (const r of extra) if (r.sel != t.read && P.css != "content" || pseudo && P.css != "content") reads.push(r)
  if (pseudo) reads.push({sel: ".n", prop: P.css, pseudo})
  add({name: `W.${kind}.${t.name}${ps}`, group: "winner", exts: place(rules), reads, nested, pointer, focus, ...PIECES(!!pointer)})
}
const KINDS: Kind[] = ["importance", "specificity", "nested", "state", "list", "is", "not", "order", "emission"]
for (const kind of KINDS) for (const t of TARGETS) { winner(kind, t); if (["mark", "line"].includes(t.name)) winner(kind, t) }
for (const kind of KINDS.filter(k => !["nested", "emission", "state"].includes(k))) for (const ps of ["::before", "::after", "::selection"]) winner(kind, pick(TARGETS.slice(0, 2)), ps)
for (const ps of ["::before", "::selection"]) winner("state", TARGETS[1], ps)
for (const t of TARGETS.slice(0, 2)) for (const ps of ["::before", "::after", "::selection"]) winner("pseudo", t, ps)

// ---- 2. Computed values. The chain: the content, line 1 (class L), a mark (class m) and a mark inside it (class n).
const CHAIN = {marks: [{spec: {class: "m"}, from: 0, to: 9}, {spec: {class: "n"}, from: 2, to: 6}], lines: [{spec: {class: "L"}, line: 0}]}
const SEL = [".cm-content", ".L", ".m", ".n"]
const chainReads = (props: string[], sels = SEL): Read[] => sels.flatMap(s => props.map(prop => ({sel: s, prop})))
const SIZES = ["0.8em", "1.5em", "75%", "150%", "20px", "2em", "1.25em", "90%", "2.5vw", "3vh", "min(2em, 30px)", "min(150%, 20px)"]
const theme = (spec: any): Ext => ({kind: pick(["theme", "baseTheme"]), spec})
for (let i = 0; i < 12; i++) {
  const spec: any = {}
  for (const s of SEL) if (s != ".cm-content" || chance(0.5)) spec[s] = {fontSize: pick(SIZES)}
  spec[".L"].letterSpacing = pick(["0.1em", "0.25em"]); spec[".L"].textIndent = pick(["2em", "1.5em"])
  spec[".m"].paddingLeft = pick(["0.5em", "1.5em", "1vw", "2vh", "min(1em, 2vw)"]); spec[".n"].borderTopLeftRadius = pick(["0.5em", "0.75em"])
  spec[".n"].marginRight = pick(["-0.5em", "0.25em"])
  if (chance(0.5)) spec[".n"].letterSpacing = "0.5em"
  add({name: "V.em", group: "em", exts: [theme(spec)], ...CHAIN, reads: [...chainReads(["font-size"]), ...chainReads(["letter-spacing", "text-indent"], [".L", ".m", ".n"]),
    {sel: ".m", prop: "padding-left"}, {sel: ".n", prop: "border-top-left-radius"}, {sel: ".n", prop: "margin-right"}]})
}
for (let i = 0; i < 10; i++) {
  const spec: any = {}
  spec[pick([".cm-scroller", ".cm-content", ".L"])] = {lineHeight: pick(["1.2", "1.5", "2", 1.75, "0.9"])}
  for (const s of [".L", ".m", ".n"]) (spec[s] ??= {}).fontSize = pick(SIZES)
  if (chance(0.4) && !spec[".L"].lineHeight) spec[".m"].lineHeight = pick(["1.5em", "28px", "normal", "2"])
  add({name: "V.lineHeight", group: "lineHeight", exts: [theme(spec)], ...CHAIN, reads: chainReads(["line-height", "font-size"])})
}
for (let i = 0; i < 3; i++) add({name: "V.lineHeight.percent", group: "lineHeightPercent", exts: [theme({".L": {fontSize: "20px", lineHeight: pick(["150%", "120%", "200%"])}, ".m": {fontSize: pick(["10px", "2em"])}, ".n": {fontSize: "30px", lineHeight: pick(["50%", "180%"])}})],
  ...CHAIN, reads: chainReads(["line-height", "font-size"], [".L", ".m", ".n"])})
for (let i = 0; i < 12; i++) {
  // the content's weight is one side of each boundary of the steps; line 1 (L) is bolder than it and line 2 (K) lighter
  const W = ["bolder", "lighter"], spec: any = {".cm-content": {fontWeight: ["1", "99", "100", "349", "350", "549", "550", "749", "750", "899", "900", "950"][i]}, ".L": {fontWeight: "bolder"}, ".K": {fontWeight: "lighter"}, ".m": {fontWeight: pick(["lighter", "lighter", "600", "200", "normal"])}, ".n": {fontWeight: pick(W)}}
  add({name: "V.bolder", group: "bolder", exts: [theme(spec)], ...CHAIN, lines: [...CHAIN.lines, {spec: {class: "K"}, line: 1}], reads: chainReads(["font-weight"], [...SEL, ".K"])})
}
const COLOR_PROPS: [string, string][] = [["backgroundColor", "background-color"], ["borderTopColor", "border-top-color"], ["outlineColor", "outline-color"], ["textDecorationColor", "text-decoration-color"]]
for (let i = 0; i < 6; i++) {
  const [js, css] = COLOR_PROPS[i % 4]
  add({name: "V.currentColor", group: "currentColor", exts: [theme({".cm-content": {color: color()}, ".L": {color: color(), [js]: "currentColor"}, ".m": {color: chance(0.5) ? color() : "currentColor", [js]: pick(["currentColor", "currentcolor"])}, ".n": {color: color()}})],
    ...CHAIN, reads: chainReads(["color", css])})
}
// a color inherited as currentColor by a piece with a color of its own
for (let i = 0; i < 5; i++) {
  const [js, css] = i < 2 ? ["caretColor", "caret-color"] : COLOR_PROPS[i - 2]
  add({name: "V.currentColor.inherited", group: "currentColorInherited", exts: [theme({".L": {color: color(), [js]: "currentColor"}, ".m": {color: color(), ...(i < 2 ? {} : {[js]: "inherit"})}, ".n": {color: color(), ...(i < 2 && chance(0.5) ? {} : {[js]: "inherit"})}})],
    ...CHAIN, reads: chainReads(["color", css], [".L", ".m", ".n"])})
}
const INH: [string, string, () => string][] = [["paddingLeft", "padding-left", () => 1 + int(30) + "px"], ["backgroundColor", "background-color", color], ["opacity", "opacity", () => "0." + (1 + int(8))],
  ["zIndex", "z-index", () => String(int(90))], ["borderTopLeftRadius", "border-top-left-radius", () => 1 + int(20) + "px"], ["verticalAlign", "vertical-align", () => pick(["sub", "top", "3px"])],
  ["letterSpacing", "letter-spacing", () => 1 + int(9) + "px"], ["textIndent", "text-indent", () => 1 + int(30) + "px"], ["fontStyle", "font-style", () => "italic"], ["caretColor", "caret-color", color],
  ["cursor", "cursor", () => pick(["pointer", "crosshair"])], ["visibility", "visibility", () => "hidden"], ["textAlign", "text-align", () => pick(["center", "right"])], ["userSelect", "user-select", () => pick(["none", "all", "text"])],
  ["tabSize", "tab-size", () => String(1 + int(7))], ["lineHeight", "line-height", () => pick(["1.7", "31px"])], ["pointerEvents", "pointer-events", () => "none"], ["wordBreak", "word-break", () => "break-all"], ["overflowWrap", "overflow-wrap", () => "anywhere"]]
for (let i = 0; i < 10; i++) {
  const ps = [0, 1, 2].map(k => INH[(i * 2 + k * 6 + (k == 2 ? int(3) : 0)) % INH.length]), spec: any = {".L": {}, ".m": {}, ".n": {}}
  for (const [js, , val] of new Set(ps)) {
    spec[".L"][js] = val()
    const m = pick(["inherit", "initial", null]), n = pick(["inherit", "initial"])
    if (m) spec[".m"][js] = m
    spec[".n"][js] = n
  }
  const over = chance(0.5) ? [{kind: "theme", prec: "lowest", spec: {".m": Object.fromEntries(ps.map(([js, , val]) => [js, val()]))}} as Ext] : []
  add({name: "V.inheritInitial", group: "inheritInitial", exts: [theme(spec), ...over], ...CHAIN, reads: chainReads([...new Set(ps.map(p => p[1]))], [".cm-content", ".L", ".m", ".n"])})
}
// white-space in the editable content and out of it: what the page gives for the values of design.md §5.2
for (const editable of [true, false]) for (const [a, b, c] of [["normal", "nowrap", "pre"], ["pre-wrap", "pre-line", "break-spaces"], ["nowrap", "initial", "inherit"]])
  add({name: `V.whiteSpace.${editable ? "editable" : "readonly"}`, group: "whiteSpace", exts: [{kind: "theme", spec: {".L": {whiteSpace: a}, ".m": {whiteSpace: b}, ".n": {whiteSpace: c}, "kbd": {whiteSpace: a}}}], ...CHAIN, widget: {tag: "kbd", line: 1}, editable,
    reads: chainReads(["white-space"], [...SEL, "kbd"])})
const SIDES = ["Top", "Right", "Bottom", "Left"]
for (let i = 0; i < 10; i++) {
  const S = pick(SIDES), s = S.toLowerCase(), w = (js: string) => `border${S}${js}`, wd = () => 1 + int(9) + "px"
  const spec: any = {".L": {[w("Width")]: wd()}, ".m": {}, ".n": {}}
  if (chance(0.4)) spec[".L"][w("Style")] = pick(["none", "solid", "dotted"])
  if (i % 3 == 0) { spec[".m"]["border" + S] = `${wd()} solid ${color()}`; spec[".m"]["&.m2"] = {[w("Style")]: "none"}; spec[".n"][w("Style")] = "solid"; spec[".n"][w("Width")] = wd() }
  else if (i % 3 == 1) { spec[".m"]["border" + S] = pick([wd(), `${wd()} red`]); spec[".n"] = {[w("Style")]: "double", ["border" + S + "Width"]: wd()} }
  else { spec[".L"][w("Style")] = "solid"; spec[".m"] = {[w("Width")]: "inherit", [w("Style")]: "dashed"}; spec[".n"] = {["border" + S]: `${wd()} dotted`, "&.n": {[w("Style")]: "none"}} }
  spec[".L"].outlineWidth = wd(); spec[".L"].outlineStyle = "none"; spec[".m"].outline = `${wd()} solid ${color()}`
  add({name: "V.borderNone", group: "borderNone", exts: [theme(spec)], ...CHAIN, marks: [{spec: {class: "m m2"}, from: 0, to: 9}, CHAIN.marks[1]],
    reads: [...chainReads([`border-${s}-width`, `border-${s}-style`, `border-${s}-color`], [".L", ".m", ".n"]), ...chainReads(["outline-width", "outline-style"], [".m"])]})
}
for (let i = 0; i < 2; i++) add({name: "V.outlineNone", group: "noneWidth", exts: [theme({".L": {outlineWidth: 1 + int(9) + "px", outlineStyle: "none"}, ".m": {outline: `${1 + int(9)}px none red`}, ".n": {outlineWidth: "inherit", outlineStyle: "solid"}})],
  ...CHAIN, reads: chainReads(["outline-width", "outline-style"], [".L", ".m", ".n"])})
// a border width inherited from a piece whose own style is none
for (const S of ["Left", "Top"]) add({name: "V.borderNone.inherited", group: "noneWidth", exts: [theme({".L": {[`border${S}Width`]: 2 + int(8) + "px"}, ".m": {[`border${S}Width`]: "inherit"}, ".n": {[`border${S}Width`]: "inherit", [`border${S}Style`]: "solid"}})],
  ...CHAIN, reads: chainReads([`border-${S.toLowerCase()}-width`, `border-${S.toLowerCase()}-style`], [".L", ".m", ".n"])})
for (let i = 0; i < 3; i++) add({name: "V.borderFraction", group: "borderFraction", exts: [theme({".L": {borderLeft: `${pick(["1.2px", "1.8px", "2.5px"])} solid red`}, ".m": {borderLeft: `${pick(["0.3px", "0.6px"])} solid`, outline: `${pick(["1.7px", "0.4px"])} solid`}, ".n": {borderLeft: `${pick(["0.1em", "0.2em"])} solid`}})],
  ...CHAIN, reads: [...chainReads(["border-left-width"], [".L", ".m", ".n"]), {sel: ".m", prop: "outline-width"}]})
// a value the property allows, then one it does not (design.md §5.1), in a stronger rule or in one style (style-mod drops
// a property name's `_x`, so one style can hold a property twice)
const BAD: [string, string, () => string, string[]][] = [
  ["paddingLeft", "padding-left", () => 1 + int(30) + "px", ["-3px", "-0.5em", "NaN", "Infinity"]], ["fontSize", "font-size", () => 10 + int(20) + "px", ["-3px", "-1em", "-50%", "NaN"]],
  ["lineHeight", "line-height", () => pick(["1.5", "2", "30px"]), ["-1.5", "-2px", "Infinity"]], ["fontWeight", "font-weight", () => String(100 + int(800)), ["0", "1001", "-5", "NaN"]],
  ["flexGrow", "flex-grow", () => String(1 + int(5)), ["-1", "NaN"]], ["flexShrink", "flex-shrink", () => String(2 + int(5)), ["-0.5"]],
  ["width", "width", () => 10 + int(90) + "px", ["-1px"]], ["minHeight", "min-height", () => 10 + int(9) + "px", ["-1px"]], ["maxWidth", "max-width", () => 100 + int(90) + "px", ["-4px"]],
  ["outlineWidth", "outline-width", () => 1 + int(9) + "px", ["-1px"]], ["borderLeftWidth", "border-left-width", () => 1 + int(9) + "px", ["-2px"]],
]
const nth: Record<string, number> = {}
/** The values of a list in turn, by name: each is met as often as another. */
const cycle = <T,>(name: string, xs: readonly T[]): T => xs[(nth[name] = (nth[name] ?? -1) + 1) % xs.length]
for (let i = 0; i < 12; i++) {
  const spec: any = {".L": {}, ".m": {borderLeftStyle: "solid", outlineStyle: "solid"}}, strong: any = {".L": {}, ".m": {}}, reads: Read[] = []
  for (const k of [i, i + 4, i + 8]) {
    const [js, css, good, bad] = BAD[k % BAD.length], s = /[wW]idth|[hH]eight/.test(js) && !/line|border|outline/.test(js) ? ".L" : pick([".L", ".m"])
    const at = /border|outline/.test(js) ? ".m" : s
    if (chance(0.5)) { spec[at][js + "_ok"] = good(); spec[at][js] = cycle(js, bad) } else { spec[at][js] = good(); strong[at][js] = cycle(js, bad) }
    reads.push({sel: at, prop: css})
  }
  const op1 = pick(["1.5", "-0.5", "7", "0.4"])
  strong[".m"].opacity = op1; reads.push({sel: ".m", prop: "opacity"})
  add({name: "V.notAllowed", group: "notAllowed", exts: [{kind: "theme", spec: strong}, {kind: "theme", spec}], ...CHAIN, reads})
}
// negative values of properties whose numbers design.md §5.1's list does not name
for (const [js, css, good, bad] of [["borderTopLeftRadius", "border-top-left-radius", "7px", "-3px"], ["tabSize", "tab-size", "3", "-2"], ["backgroundSize", "background-size", "7px 8px", "-7px 8px"]] as const)
  add({name: "V.negativeOther", group: "negativeOther", exts: [{kind: "theme", spec: {".m": {[js]: bad}}}, {kind: "theme", spec: {".m": {[js]: good}}}], ...CHAIN, reads: [{sel: ".m", prop: css}]})
for (let i = 0; i < 16; i++) {
  const inset = i % 2 == 1, [a, b] = inset ? ["insetInlineStart", "insetInlineEnd"] : ["marginInlineStart", "marginInlineEnd"], phys = inset ? ["left", "right"] : ["marginLeft", "marginRight"]
  const len = () => 1 + int(40) + "px", L = pick([a, b]), spec: any = {".L": {}, ".m": {}, ".n": {}}, strong: any = {".L": {}, ".m": {}}
  if (inset) for (const s of [".L", ".m", ".n"]) spec[s].position = "relative"
  const how = pick(["dir", "theme", "content"]), dir = pick(["rtl", "rtl", "ltr"])
  if (how == "theme") spec[pick([".L", ".m"])].direction = dir
  // the inline property and one physical side of one piece: which wins turns on the side the direction names
  const side = phys[+((L == a) != (dir == "ltr"))], P1 = dir == "ltr" || chance(0.6) ? side : pick(phys)
  if (inset) { spec[".L"][L] = len(); spec[".m"][P1] = len(); strong[".m"][L] = len(); spec[".n"][pick([a, b])] = len() }
  else {
    spec[".L"][a] = len(); spec[".L"][b] = len()
    if (chance(0.5)) { spec[".m"][P1] = len(); strong[".m"][L] = len() } else { spec[".m"][L] = len(); strong[".m"][P1] = len() }
    spec[".n"] = {[phys[0]]: len(), [L]: len()}
  }
  const cssA = inset ? ["left", "right"] : ["margin-left", "margin-right"]
  add({name: inset ? "V.inline.inset" : "V.inline.margin", group: "inline", exts: [{kind: "theme", spec: strong}, {kind: "theme", spec}], marks: [{spec: {class: "m", ...(how == "dir" && chance(0.5) ? {attributes: {dir}} : {})}, from: 0, to: 9}, CHAIN.marks[1]],
    lines: [{spec: {class: "L", ...(how == "dir" ? {attributes: {dir}} : {})}, line: 0}], ...(how == "content" ? {content: [{dir}]} : {}),
    reads: chainReads(["direction", ...cssA], [".L", ".m", ".n"])})
}

// ---- 3. `style` attributes of a mark, a line, the content and the editor
type Place = "mark" | "line" | "content" | "editor"
const PLACES: Place[] = ["mark", "line", "content", "editor"]
/** What a program needs to give `style` (one text, or several values of a facet) to one piece. */
function styled(where: Place, style: string[]): Partial<Prog> {
  const one = {attributes: {style: style[0]}}
  return {marks: [{spec: {class: "m", ...(where == "mark" ? one : {})}, from: 0, to: 9}, CHAIN.marks[1]], lines: [{spec: {class: "L", ...(where == "line" ? one : {})}, line: 0}],
    ...(where == "content" ? {content: style.map(s => ({style: s}))} : where == "editor" ? {editor: style.map(s => ({style: s}))} : {})}
}
const AT: Record<Place, string> = {mark: ".m", line: ".L", content: ".cm-content", editor: "&"}
for (let i = 0; i < 24; i++) {
  const where = PLACES[i % 4], ps = shuffle(PROPS.filter(p => where != "editor" || p.inh)).slice(0, 3), rule: any = {}, second: any = {}, style: string[] = []
  ps.forEach((p, k) => {
    const [a, b, c] = distinct(p, 3), mode = k ? int(5) : (i >> 2) % 4
    rule[p.js] = mode == 1 || mode == 3 ? imp(a) : a
    if (chance(0.5)) second[p.js] = b
    style.push(`${p.css}: ${c}${mode == 2 || mode == 3 ? " !important" : ""}`)
  })
  const more = {mark: ".m.m", line: ".L.L", content: ".cm-content[role=textbox].cm-content", editor: "&.cm-editor.cm-editor"}[where]
  const text = chance(0.6) || where == "mark" || where == "line" ? [style.join("; ")] : style
  add({name: `S.rules.${where}`, group: "styleRules", exts: [{kind: "theme", spec: {[more]: rule}}, theme({[AT[where]]: second})], ...styled(where, text),
    reads: chainReads(ps.map(p => p.css), where == "editor" ? [".cm-scroller", ".cm-content", ".m"] : [AT[where], ".n"])})
}
const SHORT: [string, string[]][] = [
  ["padding: 1px 2px 3px 4px", ["padding-top", "padding-right", "padding-bottom", "padding-left"]], ["padding: 5px 7px 9px", ["padding-top", "padding-right", "padding-bottom", "padding-left"]],
  ["padding: 0.5em 11px", ["padding-top", "padding-right", "padding-bottom", "padding-left"]], ["padding-left: 40px; padding: 6px", ["padding-top", "padding-left"]],
  ["margin: 3px 5px 7px", ["margin-top", "margin-right", "margin-bottom", "margin-left"]], ["margin: 4px; margin-left: 9px", ["margin-right", "margin-left"]],
  ["border-left-color: #010203; border: 2px dotted", ["border-left-color", "border-left-width", "border-left-style", "border-top-width"]],
  ["border: 3px solid teal; border-left: dashed", ["border-top-width", "border-top-style", "border-top-color", "border-left-width", "border-left-style", "border-left-color"]],
  ["border-style: solid dashed; border-width: 1px 2px 3px 4px; border-color: red blue", ["border-top-width", "border-right-width", "border-bottom-width", "border-left-width", "border-right-style", "border-bottom-style", "border-left-color", "border-bottom-color"]],
  ["border-bottom: #abc 5px double", ["border-bottom-width", "border-bottom-style", "border-bottom-color", "border-top-width"]],
  ["border-radius: 6px", ["border-top-left-radius", "border-top-right-radius", "border-bottom-right-radius", "border-bottom-left-radius"]],
  ["outline: 1px dashed #123", ["outline-width", "outline-style", "outline-color"]], ["outline-color: red; outline: solid 4px", ["outline-width", "outline-style", "outline-color"]],
  ["background-color: red; background: none", ["background-color", "background-image"]], ["background: #0f08", ["background-color", "background-image"]],
  ["background: url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg'/>\"); background-color: lime", ["background-color"]],
  ["text-decoration: underline wavy 2px", ["text-decoration-line", "text-decoration-style", "text-decoration-thickness", "text-decoration-color"]],
  ["text-decoration-style: dotted; text-decoration: line-through #00f", ["text-decoration-line", "text-decoration-style", "text-decoration-thickness", "text-decoration-color"]],
  ["text-decoration: overline underline", ["text-decoration-line", "text-decoration-style"]], ["overflow: hidden", ["overflow-x", "overflow-y"]], ["overflow: hidden auto", ["overflow-x", "overflow-y"]],
  ["flex: 3", ["flex-grow", "flex-shrink", "flex-basis"]], ["flex: 2 5 30px", ["flex-grow", "flex-shrink", "flex-basis"]],
  ["position: relative; inset: 1px 2px 3px 4px", ["top", "left"]], ["margin-inline: 3px 8px", ["margin-left", "margin-right"]],
  ["font: inherit", ["font-size", "font-weight", "font-style"]], ["padding: inherit", ["padding-left", "padding-top"]], ["border: initial", ["border-left-width", "border-left-style"]],
  ["word-wrap: anywhere", ["overflow-wrap"]],
]
const TEXTS: [string, string[]][] = [
  ["color: red; color: blue", ["color"]], ["color: #111213 !important; color: blue", ["color"]], ["color: red; color: nope", ["color"]], ["color: blue; color: red !important; color: lime !important", ["color"]],
  ["letter-spacing: 3px;;; ; color: teal", ["letter-spacing", "color"]], ["colour: red; color: green", ["color"]], ["color red; letter-spacing: 4px", ["color", "letter-spacing"]],
  ["color: 12; letter-spacing: 4", ["color", "letter-spacing"]], ["color: red blue; background-color: #12345", ["color", "background-color"]], ["color: rgb(1, 2); letter-spacing: 2 px", ["color", "letter-spacing"]],
  ["/* a; b: c */ color: /* x */ teal /* ; */; letter-spacing: 2px /* end", ["color", "letter-spacing"]], ["color:red!important;letter-spacing :  5px", ["color", "letter-spacing"]], ["color: red ! important", ["color"]],
  ["color: red !IMPORTANT; color: blue", ["color"]], ["color: red !importan; letter-spacing: 1px", ["color", "letter-spacing"]], ["COLOR: RED; Letter-Spacing: 6PX", ["color", "letter-spacing"]],
  ["\n  color :\tnavy ;\n letter-spacing:7px\n", ["color", "letter-spacing"]], ["font-family: \"a;b\", serif; color: olive", ["font-family", "color"]], ["font-family: 'x: y'; letter-spacing: 8px", ["font-family", "letter-spacing"]],
  ["background-image: url(a;b); color: maroon", ["color"]], ["padding: -3px; padding-left: 5px; padding-left: -5px", ["padding-left", "padding-top"]], ["padding: 1px 2px 3px 4px 5px; padding-top: 6px", ["padding-left", "padding-top"]],
  ["border: 2px solid; border: 3px nope", ["border-left-width", "border-left-style"]], ["font-size: 20px; font-size: 10", ["font-size"]], ["font-size: 150%; font-size: -1em; padding-left: 1em", ["font-size", "padding-left"]],
  ["letter-spacing: 0; padding-left: 0; color: Teal", ["letter-spacing", "padding-left", "color"]], ["letter-spacing: +2px; padding-left: .5em; margin-left: -1.5e1px", ["letter-spacing", "padding-left", "margin-left"]],
  ["text-decoration: underline underline; letter-spacing: 1px", ["text-decoration-line", "letter-spacing"]],
  ["direction: rtl; margin-inline-start: 3px; margin-right: 5px", ["direction", "margin-left", "margin-right"]], ["margin-right: 5px; margin-inline-start: 3px; direction: rtl", ["direction", "margin-left", "margin-right"]],
]
const UNCLOSED: [string, string[]][] = [["letter-spacing: 2px; color: rgb(1, 2, 3", ["letter-spacing", "color"]], ["color: hsl(120, 50%, 50%", ["color"]], ["color: red; font-family: \"a b", ["color", "font-family"]]]
/** The place of a style text: any piece; the editor's own values are read through .cm-scroller, which a rule makes
 * inherit the property when it is not inherited. */
function readText(name: string, group: string, [text, props]: [string, string[]], where: Place) {
  const js = (p: string) => p.replace(/-(.)/g, (_, c) => c.toUpperCase()), weak: any = {}
  const ed = where == "editor"
  for (const p of props) if (/^(color|letter-spacing|padding-(top|left))$/.test(p)) weak[js(p)] = p == "color" ? "#0a0b0c" : "13px"
  const spec: any = {".cm-content": {...(where == "content" ? weak : {})}, ".L": {fontSize: "20px", ...(where == "line" ? weak : {})}, ".m": where == "mark" ? weak : {}}
  if (ed) { spec["&"] = weak; spec[".cm-scroller"] = Object.fromEntries(props.flatMap(p => [p, p.replace(/^(border-.*|outline)-width$/, "$1-style")]).map(p => [js(p), "inherit"])) }
  add({name, group, exts: [{kind: "theme", spec}], ...styled(where, [text]), reads: props.map(prop => ({sel: ed ? ".cm-scroller" : AT[where], prop}))})
}
SHORT.forEach((s, i) => readText("S.shorthand", "styleShorthand", s, /flex|inset|overflow|inline/.test(s[0]) ? pick(["mark", "line"]) : PLACES[(i + int(2)) % 4]))
TEXTS.forEach((s, i) => readText("S.text", "styleText", s, /inline/.test(s[0]) ? "mark" : PLACES[(i + int(2)) % 4]))
UNCLOSED.forEach(s => readText("S.unclosed", "styleUnclosed", s, pick(["mark", "line"])))
const NAMES = ("aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen transparent").split(" ")
const byte = () => int(256), pc = () => int(101) + "%", al = () => cycle("alpha", ["0", "0.25", "0.5", ".3", "1", "40%", "75%"])
const NOTATION: (() => string)[] = [
  () => "#" + Array.from({length: 3}, () => pick([...HEX])).join(""), () => "#" + Array.from({length: 4}, () => pick([...HEX])).join(""), color, () => color().toUpperCase(), () => color() + pick([...HEX]) + pick([...HEX]),
  () => `rgb(${byte()}, ${byte()}, ${byte()})`, () => `rgba(${byte()},${byte()},${byte()},${al()})`, () => `rgb(${byte()}, ${byte()}, ${byte()}, ${al()})`, () => `rgb(${pc()}, ${pc()}, ${pc()})`,
  () => `hsl(${int(361)}, ${pc()}, ${pc()})`, () => `hsla(${int(361)}, ${pc()}, ${pc()}, ${al()})`, () => `hsl(${cycle("hue", ["-90", "480", "120deg", "0.5turn"])}, ${pc()}, ${pc()})`]
const MODERN: (() => string)[] = [() => `rgb(${byte()} ${byte()} ${byte()})`, () => `rgb(${byte()} ${byte()} ${byte()} / ${al()})`, () => `hsl(${int(361)} ${pc()} ${pc()})`, () => `hsl(${int(361)}deg ${pc()} ${pc()} / ${al()})`,
  () => `rgb(${cycle("channel", ["300", "-20", "127.5"])}, ${byte()}, ${byte()})`, () => `RGB(${byte()}, ${byte()}, ${byte()})`]
const COLORED = ["color", "background-color", "border-top-color", "border-right-color", "border-bottom-color", "border-left-color", "outline-color", "text-decoration-color"]
function colorProgram(name: string, group: string, vals: string[]) {
  const texts = [0, 1].map(k => COLORED.map((p, i) => vals[k * 8 + i] ? `${p}: ${vals[k * 8 + i]}` : "").filter(Boolean).join("; "))
  add({name, group, exts: [{kind: "theme", spec: {".L": {color: "#010101"}}}], marks: [{spec: {class: "m", attributes: {style: texts[0]}}, from: 0, to: 9}], lines: [{spec: {class: "L", attributes: {style: texts[1]}}, line: 0}],
    reads: vals.map((_, i) => ({sel: i < 8 ? ".m" : ".L", prop: COLORED[i % 8]}))})
}
for (let i = 0; i < 6; i++) colorProgram("S.color.notation", "color", Array.from({length: 16}, (_, k) => NOTATION[(i * 16 + k) % NOTATION.length]()))
for (let i = 0; i < 2; i++) colorProgram("S.color.modern", "color", Array.from({length: 16}, (_, k) => MODERN[(i * 16 + k) % MODERN.length]()))
{ const names = shuffle(NAMES); for (let i = 0; i < names.length; i += 16) colorProgram("S.color.names", "colorNames", names.slice(i, i + 16)) }

// ---- 4. Elements: each name of design.md §5.4's default look, and names with no look
const INLINE_NAMES = ["b", "strong", "i", "em", "cite", "var", "dfn", "u", "ins", "s", "strike", "del", "code", "kbd", "samp", "tt", "small", "sub", "sup", "big", "mark"]
const BLOCK_NAMES = ["div", "section", "article", "aside", "header", "footer", "nav", "main"]
const LOOK = ["font-weight", "font-style", "text-decoration-line", "font-family", "font-size", "vertical-align", "color", "background-color", "display"]
for (const tag of [...INLINE_NAMES, "q", "a", "abbr", "x-y", ...BLOCK_NAMES]) {
  const against: any = pick([{fontWeight: "300", fontStyle: "normal", textDecorationLine: "none", fontFamily: "serif", fontSize: "11px", verticalAlign: "baseline", color: "#123456", backgroundColor: "initial", display: "inline-block"},
    {fontWeight: "lighter", fontStyle: "oblique", textDecorationLine: "overline", fontFamily: "sans-serif", fontSize: "2em", verticalAlign: "3px", color: "#654321", backgroundColor: "#eeeeee", display: "inline"}])
  add({name: `E.${tag}`, group: "elements", exts: [theme({".L": {fontWeight: pick(["300", "500", "600", "normal"]), fontFamily: "serif", fontSize: pick(["16px", "20px", "1.5em"]), color: "#0a0b0c"}, ".k": against, ...(chance(0.5) ? {[`${tag} ${tag}`]: {letterSpacing: "2px"}} : {})})],
    marks: [{spec: {tagName: tag, class: "o"}, from: 0, to: 4}, {spec: {tagName: tag, class: "i"}, from: 1, to: 3}, {spec: {tagName: tag, class: "k"}, from: 5, to: 9}], lines: [{spec: {class: "L"}, line: 0}],
    ...(BLOCK_NAMES.includes(tag) ? {wrappers: [{spec: {tagName: tag, attributes: {class: "wo"}}, from: 1, to: 2}]} : {}),
    reads: [...[".o", ".i", ".k"].flatMap(s => LOOK.map(prop => ({sel: s, prop}))), ...(BLOCK_NAMES.includes(tag) ? [{sel: ".wo", prop: "display"}, {sel: ".wo", prop: "font-weight"}] : [])]})
}
const DIRS = ["ltr", "rtl", "auto", "LTR", "RTL", "Auto", "AUTO", "x", ""]
for (const dir of DIRS) for (const where of ["mark", "line", "wrapper", "content"] as const) {
  if (where == "wrapper" && !/^(rtl|RTL|auto|x)$/.test(dir)) continue
  const a = {dir}, outer = pick(["rtl", "ltr"]), hebrew = chance(0.5)
  add({name: `D.${where}.${dir || "empty"}`, group: "dir", exts: [theme({[where == "content" ? ".cm-scroller" : ".cm-content"]: {direction: outer}, ".n": {direction: pick(["inherit", "initial"])}, ...(chance(0.3) ? {".m": {unicodeBidi: "normal"}} : {})})],
    text: [hebrew ? "\u05d0\u05d1\u05d2\u05d3 \u05d4\u05d5\u05d6\u05d7" : "abcd efgh", "ijkl mnop", "qrst"],
    marks: [{spec: {class: "m", attributes: where == "mark" ? a : {}}, from: 0, to: 9}, {spec: {class: "n"}, from: 2, to: 6}], lines: [{spec: {class: "L", attributes: where == "line" ? a : {}}, line: 0}],
    ...(where == "wrapper" ? {wrappers: [{spec: {tagName: "section", attributes: {class: "wr", ...a}}, from: 0, to: 1}]} : {}), ...(where == "content" ? {content: [a]} : {}),
    // the unicode-bidi of a block element with no dir is group blockBidi's
    reads: [...chainReads(["direction"]), ...chainReads(["unicode-bidi"], [".m", ".n"]), ...(where == "wrapper" ? chainReads(["direction"], [".wr"]) : []),
      ...(where == "mark" || !/^(ltr|rtl|auto)$/i.test(dir) ? [] : [{sel: {line: ".L", wrapper: ".wr", content: ".cm-content"}[where], prop: "unicode-bidi"}])]})
}
for (let i = 0; i < 3; i++) add({name: "D.themeAgainst", group: "dir", exts: [{kind: "theme", spec: {".m": {direction: "ltr", unicodeBidi: "normal"}, ".cm-content": {direction: "ltr"}}}], marks: [{spec: {class: "m", attributes: {dir: pick(["rtl", "RTL"])}}, from: 0, to: 9}, CHAIN.marks[1]], lines: CHAIN.lines,
  content: [{dir: "rtl"}], reads: [...chainReads(["direction"]), ...chainReads(["unicode-bidi"], [".cm-content", ".m", ".n"])]})
for (const tag of ["div", "section", "x-y"]) add({name: "E.blockBidi", group: "blockBidi", exts: [{kind: "theme", spec: {".m": {display: "inline"}, ".n": {unicodeBidi: "inherit"}}}], marks: [{spec: {tagName: tag, class: "m"}, from: 0, to: 9}, CHAIN.marks[1]], lines: CHAIN.lines,
  wrappers: [{spec: {tagName: tag, attributes: {class: "wr"}}, from: 0, to: 1}], reads: [...chainReads(["unicode-bidi", "display"], [".wr", ".cm-content", ".L", ".m"]), {sel: ".n", prop: "unicode-bidi"}]})

// ---- 5. At-rules and lists
const MEDIA = ["print", "screen", "all"]
for (let i = 0; i < 12; i++) {
  const [a, b] = distinct(PROPS[0], 2), [c, d] = distinct(PROPS[1], 2), [e, f] = distinct(PROPS[2], 2), m = MEDIA[i % 3], m2 = pick(MEDIA)
  const spec: any = {}, at = {[`@media ${m}`]: {".m": {color: a}, ".L": {letterSpacing: e}, ...(chance(0.4) ? {".n, .L": {backgroundColor: c}} : {".n": {backgroundColor: c}})}}
  const first = chance(0.5), plain = {".m": {color: b}, ".n": {backgroundColor: d}}
  Object.assign(spec, first ? {...at, ...plain} : {...plain, ...at})
  add({name: `A.media.${m}`, group: "media", exts: shuffle([{kind: pick(["theme", "baseTheme"]), spec} as Ext, {kind: "theme", spec: {[`@media ${m2}`]: {".L": {letterSpacing: f}, ".m .n": {color: "#070809"}}}} as Ext]), ...CHAIN,
    reads: [...chainReads(["color", "background-color", "letter-spacing"], [".L", ".m", ".n"])]})
}
for (let i = 0; i < 6; i++) {
  const m = MEDIA[1 + i % 2], key = i < 3 ? "&" : pick(["& .m", "&.cm-editor"]), [a, b] = distinct(PROPS[0], 2), [e, f] = distinct(PROPS[2], 2)
  add({name: "A.media.amp", group: "mediaAmp", exts: [{kind: "theme", spec: {[`@media ${m}`]: {[key]: {color: a, letterSpacing: e}, ".n": {letterSpacing: f}}, ...(chance(0.5) ? {"&": {color: b}} : {})}}], ...CHAIN,
    reads: chainReads(["color", "letter-spacing"], [".cm-scroller", ".m", ".n"])})
}
for (let i = 0; i < 6; i++) {
  const [a, b] = distinct(PROPS[0], 2), [c, d] = distinct(PROPS[1], 2), l = shuffle([i % 2 ? ".m:has(.n)" : ".L:has(> .m)", ".n"])
  add({name: "A.list.has", group: "has", exts: [{kind: "theme", spec: {[l.join(", ")]: {color: a, backgroundColor: c}}}, {kind: "theme", prec: "low", spec: {".m, .n, .L": {color: b, backgroundColor: d}}}], ...CHAIN,
    reads: [...chainReads(["color", "background-color"], [".n"]), ...chainReads(["color", "background-color"], [i % 2 ? ".L" : ".m"]), ...chainReads(["color", "background-color"], [i % 2 ? ".m" : ".L"])],
    outside: (i % 2 ? [".m"] : [".L"]).flatMap(s => [s + " color", s + " background-color"])})
}

// ---- The resolver design.md §5 describes, over the drawn tree the output records. It writes nothing into a fixture:
// it says which programs show which rule (a resolver wrong in one named way, `WRONG`, gives a value the page did not),
// and lists every value where the page and §5 differ.
type Val = any
type Decl = {prop: string, v: Val | null, text: string, imp: boolean}  // v null: a value the property does not allow
type Simple = {k: string, v?: any, n?: string, l?: Sel[]}
type Compound = {type: string | null, parts: Simple[], pseudo?: string}
type Sel = {comb?: string, c: Compound}[]
type Rule = {sels: (Sel | null)[], decls: Decl[], medium: string | null, mod: number, ord: number, text: string, order: number}
type El = {name: string, cls: string[], attrs: Record<string, string>, kids: El[], parent: El | null, hover?: boolean, active?: boolean, focus?: boolean, style: Decl[], text: string, memo: Record<string, any>}

const NAMED: Record<string, number[]> = {red: [255, 0, 0], blue: [0, 0, 255], lime: [0, 255, 0], green: [0, 128, 0], teal: [0, 128, 128], navy: [0, 0, 128], olive: [128, 128, 0], maroon: [128, 0, 0], black: [0, 0, 0], yellow: [255, 255, 0], transparent: [0, 0, 0, 0]}
const NUM = /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i, num = (s: string) => NUM.test(s) ? Number(s) : null
function parseColor(t: string): Val | null {
  t = t.trim().toLowerCase()
  if (t == "currentcolor") return {cur: true}
  if (t in NAMED) return {c: [...NAMED[t], 1].slice(0, 4)}
  if (NAMES.includes(t)) return {name: t}
  if (t[0] == "#") {
    if (!/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(t)) return null
    const h = t.length < 6 ? [...t.slice(1)].map(x => x + x).join("") : t.slice(1), b = h.match(/../g)!.map(x => parseInt(x, 16))
    return {c: [b[0], b[1], b[2], b.length > 3 ? b[3] / 255 : 1]}
  }
  const m = /^(rgb|hsl)a?\(([^()]*)\)$/.exec(t)
  if (!m) return null
  const parts = m[2].includes(",") ? m[2].split(",").map(s => s.trim()) : m[2].trim().split(/\s*\/\s*|\s+/)
  if (parts.length < 3 || parts.length > 4) return null
  const cl = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x))
  const n = (s: string, per: number) => { const q = /%$/.test(s) ? num(s.slice(0, -1)) : num(s); return q == null ? null : /%$/.test(s) ? q / 100 * per : q }
  const alpha = parts.length > 3 ? n(parts[3], 1) : 1
  if (alpha == null) return null
  if (m[1] == "rgb") { const c = parts.slice(0, 3).map(s => n(s, 255)); return c.some(x => x == null) ? null : {c: [...c.map(x => Math.round(cl(x!, 0, 255))), cl(alpha, 0, 1)]} }
  const deg = /turn$/.test(parts[0]) ? num(parts[0].slice(0, -4))! * 360 : num(parts[0].replace(/deg$/, "")), S = n(parts[1], 1), L = n(parts[2], 1)
  if (deg == null || S == null || L == null) return null
  const h = ((deg % 360) + 360) % 360, s = cl(S, 0, 1), l = cl(L, 0, 1), f = (k0: number) => { const k = (k0 + h / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)) }
  return {c: [...[f(0), f(8), f(4)].map(x => Math.round(x * 255)), cl(alpha, 0, 1)]}
}
/** A length: {px, em, pct} summed parts are not needed: one unit, or the least of several. */
function parseLen(t: string, pct = true): Val | null {
  t = t.trim().toLowerCase()
  const m = /^min\((.*)\)$/.exec(t)
  if (m) { const l = m[1].split(",").map(x => parseLen(x, pct)); return l.some(x => !x) ? null : {min: l} }
  const u = /^(.*?)(px|em|%|vw|vh)?$/.exec(t)!, n = num(u[1])
  if (n == null || (!u[2] && n != 0) || (u[2] == "%" && !pct)) return null
  return {n, u: u[2] ?? "px"}
}
const neg = (v: Val) => v && v.min == null && v.n < 0
type PDef = {inh?: boolean, init: Val, parse: (t: string) => Val | null}
const kw = (...ws: string[]) => (t: string) => ws.includes(t.toLowerCase()) ? {kw: t.toLowerCase()} : null
const lenOr = (words: string[], allowNeg: boolean) => (t: string) => kw(...words)(t) ?? (v => v && (allowNeg || !neg(v)) ? v : null)(parseLen(t))
const nonNeg = (t: string) => { const n = num(t); return n == null || n < 0 ? null : {num: n} }
const STYLES = ["none", "solid", "dotted", "dashed", "double"], LINES = ["underline", "overline", "line-through"], WAVE = ["solid", "double", "dotted", "dashed", "wavy"]
const list = (words: string[]) => (t: string) => { const w = t.toLowerCase().trim().split(/\s+/); return w.every(x => words.includes(x)) && new Set(w).size == w.length ? {kw: words.filter(x => w.includes(x)).join(" ")} : null }
const family = (t: string) => { const l = t.match(/"[^"]*"?|'[^']*'?|[^,]+/g)!.map(s => s.trim()).filter(Boolean); return {kw: l.map(s => /^["']/.test(s) ? `"${s.replace(/^["']|["']$/g, "")}"` : s).join(", ")} }
const DEFS: Record<string, PDef> = {
  "color": {inh: true, init: {c: [0, 0, 0, 1]}, parse: parseColor}, "caret-color": {inh: true, init: {kw: "auto"}, parse: t => kw("auto")(t) ?? parseColor(t)},
  "font-family": {inh: true, init: {kw: "\"Times New Roman\""}, parse: family}, "font-size": {inh: true, init: {n: 16, u: "px"}, parse: lenOr([], false)},
  "font-weight": {inh: true, init: {num: 400}, parse: t => kw("bolder", "lighter")(t) ?? (/^normal$/i.test(t) ? {num: 400} : /^bold$/i.test(t) ? {num: 700} : (n => n != null && n >= 1 && n <= 1000 ? {num: n} : null)(num(t)))},
  "font-style": {inh: true, init: {kw: "normal"}, parse: kw("normal", "italic", "oblique")}, "line-height": {inh: true, init: {kw: "normal"}, parse: t => kw("normal")(t) ?? (n => n != null ? (n < 0 ? null : {num: n}) : lenOr([], false)(t))(num(t))},
  "letter-spacing": {inh: true, init: {kw: "normal"}, parse: t => kw("normal")(t) ?? parseLen(t, false)}, "tab-size": {inh: true, init: {num: 8}, parse: t => { const n = num(t); return n != null ? {num: n} : parseLen(t, false) }},
  "text-align": {inh: true, init: {kw: "start"}, parse: kw("start", "end", "left", "right", "center", "justify")}, "text-indent": {inh: true, init: {n: 0, u: "px"}, parse: t => parseLen(t)},
  "white-space": {inh: true, init: {kw: "normal"}, parse: kw("normal", "nowrap", "pre", "pre-wrap", "pre-line", "break-spaces")}, "word-break": {inh: true, init: {kw: "normal"}, parse: kw("normal", "break-all", "keep-all", "break-word")},
  "overflow-wrap": {inh: true, init: {kw: "normal"}, parse: kw("normal", "break-word", "anywhere")}, "direction": {inh: true, init: {kw: "ltr"}, parse: kw("ltr", "rtl")},
  "cursor": {inh: true, init: {kw: "auto"}, parse: t => ({kw: t})}, "pointer-events": {inh: true, init: {kw: "auto"}, parse: kw("auto", "none")}, "user-select": {inh: true, init: {kw: "auto"}, parse: kw("auto", "text", "none", "all")},
  "visibility": {inh: true, init: {kw: "visible"}, parse: kw("visible", "hidden")}, "unicode-bidi": {init: {kw: "normal"}, parse: kw("normal", "isolate")},
  "text-decoration-line": {init: {kw: "none"}, parse: t => kw("none")(t) ?? list(LINES)(t)}, "text-decoration-style": {init: {kw: "solid"}, parse: kw(...WAVE)}, "text-decoration-color": {init: {cur: true}, parse: parseColor}, "text-decoration-thickness": {init: {kw: "auto"}, parse: lenOr(["auto"], true)},
  "vertical-align": {init: {kw: "baseline"}, parse: lenOr(["baseline", "sub", "super", "top", "text-top", "middle", "bottom", "text-bottom"], true)},
  "display": {init: {kw: "inline"}, parse: kw("none", "block", "inline", "inline-block", "flex", "inline-flex")}, "opacity": {init: {num: 1}, parse: t => { const n = num(t); return n == null ? null : {num: Math.max(0, Math.min(1, n))} }},
  "position": {init: {kw: "static"}, parse: kw("static", "relative", "absolute", "fixed", "sticky")}, "z-index": {init: {kw: "auto"}, parse: t => kw("auto")(t) ?? (/^-?\d+$/.test(t) ? {num: +t} : null)},
  "flex-grow": {init: {num: 0}, parse: nonNeg}, "flex-shrink": {init: {num: 1}, parse: nonNeg}, "flex-basis": {init: {kw: "auto"}, parse: lenOr(["auto"], false)},
  "background-color": {init: {c: [0, 0, 0, 0]}, parse: parseColor}, "background-image": {init: {kw: "none"}, parse: t => ({kw: t})}, "background-size": {init: {kw: "auto"}, parse: t => ({kw: t})},
  "content": {init: {kw: "none"}, parse: t => ({kw: t})}, "overflow-x": {init: {kw: "visible"}, parse: kw("visible", "hidden", "clip", "auto", "scroll")}, "overflow-y": {init: {kw: "visible"}, parse: kw("visible", "hidden", "clip", "auto", "scroll")},
  "outline-width": {init: {n: 3, u: "px"}, parse: lenOr([], false)}, "outline-style": {init: {kw: "none"}, parse: kw(...STYLES)}, "outline-color": {init: {cur: true}, parse: parseColor},
}
for (const s of ["width", "height", "min-width", "min-height"]) DEFS[s] = {init: {kw: "auto"}, parse: lenOr(["auto", "max-content"], false)}
for (const s of ["max-width", "max-height"]) DEFS[s] = {init: {kw: "none"}, parse: lenOr(["none", "max-content"], false)}
const side4 = ["top", "right", "bottom", "left"], corners = ["top-left", "top-right", "bottom-right", "bottom-left"].map(c => `border-${c}-radius`)
for (const s of side4) {
  DEFS["padding-" + s] = {init: {n: 0, u: "px"}, parse: lenOr([], false)}; DEFS["margin-" + s] = {init: {n: 0, u: "px"}, parse: lenOr(["auto"], true)}; DEFS[s] = {init: {kw: "auto"}, parse: lenOr(["auto"], true)}
  DEFS[`border-${s}-width`] = {init: {n: 3, u: "px"}, parse: lenOr([], false)}; DEFS[`border-${s}-style`] = {init: {kw: "none"}, parse: kw(...STYLES)}; DEFS[`border-${s}-color`] = {init: {cur: true}, parse: parseColor}
}
for (const c of corners) DEFS[c] = {init: {n: 0, u: "px"}, parse: t => parseLen(t)}
for (const e of ["start", "end"]) { DEFS["margin-inline-" + e] = DEFS["margin-left"]; DEFS["inset-inline-" + e] = DEFS["left"] }

/** A shorthand's longhands with their values as text; null when the value is not the shorthand's; undefined for a
 * property that is no shorthand. */
function expand(prop: string, text: string): Record<string, string | null> | null | undefined {
  const words = (text.match(/[^\s(]*\([^)]*\)|\S+/g) ?? []), all = (ps: string[], v: string | null) => Object.fromEntries(ps.map(p => [p, v]))
  const four = (ps: string[]) => /^(inherit|initial)$/i.test(text) ? all(ps, text) : words.length < 1 || words.length > 4 ? null : Object.fromEntries(ps.map((p, i) => [p, words[i] ?? words[i - 2] ?? words[0]]))
  const some = (parts: Record<string, (w: string) => Val | null>) => {  // each word one member, in any order; the others initial (null)
    const r = all(Object.keys(parts), null)
    if (/^(inherit|initial)$/i.test(text)) return all(Object.keys(parts), text)
    for (const w of words) { const k = Object.keys(parts).find(k => r[k] == null && parts[k](w)); if (!k) return null; r[k] = w }
    return r
  }
  const line = (n: string) => ({[n + "-width"]: DEFS["border-top-width"].parse, [n + "-style"]: DEFS["border-top-style"].parse, [n + "-color"]: parseColor})
  let m
  if (prop == "padding" || prop == "margin") return four(side4.map(s => `${prop}-${s}`))
  if (prop == "inset") return four(side4)
  if (m = /^border-(width|style|color)$/.exec(prop)) return four(side4.map(s => `border-${s}-${m![1]}`))
  if (prop == "border-radius") return words.length == 1 ? all(corners, text) : null
  if (m = /^border-(top|right|bottom|left)$/.exec(prop)) return some(line(prop))
  if (prop == "outline") return some(line(prop))
  if (prop == "border") { const r = some(line("border-top")); return r && Object.fromEntries(side4.flatMap(s => Object.entries(r).map(([k, v]) => [k.replace("top", s), v]))) }
  if (prop == "background") return some({"background-color": parseColor, "background-image": t => /^(none$|url\(|linear-|radial-)/.test(t) ? {kw: t} : null})
  if (prop == "overflow") return words.length > 2 ? null : {"overflow-x": words[0], "overflow-y": words[1] ?? words[0]}
  if (prop == "flex") return words.length == 1 ? {"flex-grow": text, "flex-shrink": "1", "flex-basis": "0%"} : {"flex-grow": words[0], "flex-shrink": words[1], "flex-basis": words[2]}
  if (prop == "margin-inline" || prop == "inset-inline") return {[prop + "-start"]: words[0], [prop + "-end"]: words[1] ?? words[0]}
  if (prop == "font") return /^(inherit|initial)$/i.test(text) ? all(["font-family", "font-size", "font-weight", "font-style", "line-height"], text) : null
  if (prop == "text-decoration") {
    if (/^(inherit|initial|none)$/i.test(text)) return {...all(["text-decoration-style", "text-decoration-color", "text-decoration-thickness"], /^none$/i.test(text) ? null : text), "text-decoration-line": text}
    const lines = words.filter(w => LINES.includes(w)), rest = words.filter(w => !LINES.includes(w)), save = words
    if (new Set(lines).size != lines.length) return null
    words.length = 0; words.push(...rest)
    const r = some({"text-decoration-style": DEFS["text-decoration-style"].parse, "text-decoration-color": parseColor, "text-decoration-thickness": DEFS["text-decoration-thickness"].parse}); void save
    return r && {...r, "text-decoration-line": lines.length ? lines.join(" ") : null}
  }
  return undefined
}
/** design.md §5.5's reader: the declarations of a text, in order, each longhand by itself. */
function readStyle(text: string, noReset = false): Decl[] {
  let t = "", q = ""
  for (let i = 0; i < text.length; i++) {  // comments out, quotes kept whole
    if (q) { if (text[i] == q) q = "" } else if (/["']/.test(text[i])) q = text[i]
    else if (text.startsWith("/*", i)) { const e = text.indexOf("*/", i + 2); i = e < 0 ? text.length : e + 1; continue }
    t += text[i]
  }
  const parts: string[] = [""]; let depth = 0; q = ""
  for (const c of t) {
    if (q) { if (c == q) q = "" } else if (/["']/.test(c)) q = c; else if (c == "(") depth++; else if (c == ")") depth--
    if (c == ";" && !q && depth <= 0) parts.push(""); else parts[parts.length - 1] += c
  }
  const r: Decl[] = []
  for (const p of parts) {
    const j = p.indexOf(":")
    if (j < 0) continue
    let prop = p.slice(0, j).trim().toLowerCase(), v = p.slice(j + 1).trim(), imp = false
    if (prop == "word-wrap") prop = "overflow-wrap"
    const m = /\s*!\s*important$/i.exec(v)
    if (m) { imp = true; v = v.slice(0, m.index) }
    const one = (prop: string, v: string | null): Decl => ({prop, text: v ?? "", imp, v: v == null ? {initial: true} : /^inherit$/i.test(v) ? {inherit: true} : /^initial$/i.test(v) ? {initial: true} : DEFS[prop].parse(v)})
    const x = expand(prop, v)
    if (x === undefined) { if (prop in DEFS && v) r.push(one(prop, v)); continue }
    if (!x) continue
    const ds = Object.entries(x).filter(([, v]) => !(noReset && v == null)).map(([k, v]) => one(k, v))
    if (ds.every(d => d.v)) r.push(...ds)
  }
  return r
}
const NONE = Symbol("unsupported")

function parseSel(text: string): Sel {
  let i = 0
  const fail = () => { throw NONE }, ws = () => { const s = i; while (/\s/.test(text[i] || "")) i++; return i > s }
  const ident = () => { let s = ""; while (i < text.length && (/[-\w]/.test(text[i]) || text[i] > "\u007f")) s += text[i++]; if (!s) fail(); return s }
  const lst = (): Sel[] => { const r: Sel[] = []; for (;;) { ws(); r.push(complex()); ws(); if (text[i] == ",") { i++; continue } if (text[i++] == ")") return r; fail() } }
  function compound(): Compound {
    const c: Compound = {type: null, parts: []}; let any = false
    if (text[i] == "*") { i++; any = true } else if (/[a-zA-Z]/.test(text[i] || "")) { c.type = ident().toLowerCase(); any = true }
    for (;; any = true) {
      if (text[i] == ".") { i++; c.parts.push({k: "class", v: ident()}) }
      else if (text[i] == "[") { i++; const n = ident().toLowerCase(); let v = null; if (text[i] == "=") { i++; if (/["']/.test(text[i])) { const q = text[i++], e = text.indexOf(q, i); v = text.slice(i, e); i = e + 1 } else v = ident() } if (text[i++] != "]") fail(); c.parts.push({k: "attr", n, v}) }
      else if (text[i] == ":") {
        i++; const two = text[i] == ":"; if (two) i++
        const n = ident()
        if (n == "before" || n == "after" || (two && n == "selection")) c.pseudo = "::" + n
        else if (["hover", "active", "focus", "first-child"].includes(n)) c.parts.push({k: n})
        else if (n == "nth-child" && text.startsWith("(odd)", i)) { i += 5; c.parts.push({k: "odd"}) }
        else if ((n == "not" || n == "is") && text[i] == "(") { i++; c.parts.push({k: n, l: lst()}) } else fail()
      } else break
    }
    if (!any) fail()
    return c
  }
  function complex(): Sel {
    const s: Sel = [{c: compound()}]
    for (;;) { const sp = ws(), ch = text[i]; if (ch === undefined || ch == "," || ch == ")") return s; if (ch == ">") { i++; ws(); s.push({comb: ">", c: compound()}) } else if (sp) s.push({comb: " ", c: compound()}); else fail() }
  }
  const r = complex(); if (i < text.length) fail(); return r
}
type Wrong = Set<string>
const cmp = (a: number[], b: number[]) => { for (let i = 0; i < a.length; i++) if (a[i] != b[i]) return a[i] - b[i]; return 0 }
const plus = (a: number[], b: number[]) => [a[0] + b[0], a[1] + b[1]]
function matches(s: Sel, e: El, j = s.length - 1): boolean {
  const {c} = s[j]
  if (c.type && c.type != e.name) return false
  if (!c.parts.every(q => q.k == "class" ? e.cls.includes(q.v) : q.k == "attr" ? q.n! in e.attrs && (q.v == null || e.attrs[q.n!] === q.v)
    : q.k == "is" ? q.l!.some(x => matches(x, e)) : q.k == "not" ? !q.l!.some(x => matches(x, e))
    : q.k == "first-child" ? !!e.parent && e.parent.kids[0] == e : q.k == "odd" ? !!e.parent && e.parent.kids.indexOf(e) % 2 == 0 : !!(e as any)[q.k])) return false
  if (!j) return true
  if (s[j].comb == ">") return !!e.parent && matches(s, e.parent, j - 1)
  for (let p = e.parent; p; p = p.parent) if (matches(s, p, j - 1)) return true
  return false
}
function specificity(s: Sel, W: Wrong, e: El): number[] {
  let t = [0, 0]
  for (const {c} of s) {
    t = plus(t, [0, (c.type ? 1 : 0) + (c.pseudo ? 1 : 0)])
    for (const p of c.parts) {
      if (!p.l) { t = plus(t, [1, 0]); continue }
      if (W.has(p.k == "is" ? "isNone" : "notNone")) continue
      const l = p.k == "is" && W.has("isMatched") ? p.l.filter(x => matches(x, e)) : p.l
      if (W.has(p.k == "is" ? "isPseudoClass" : "notPseudoClass")) { t = plus(t, [1, 0]); continue }
      t = plus(t, l.map(x => specificity(x, W, e)).sort(cmp).pop() ?? [0, 0])
    }
  }
  return t
}

class Model {
  rules: Rule[] = []; root!: El; scroller!: El; contentEl!: El
  constructor(readonly p: Prog, out: any) {
    const el = (name: string, attrs: any, parent: El | null): El => {
      const a = Object.fromEntries(Object.entries(attrs).map(([k, v]) => [k.toLowerCase(), String(v)])), e: El = {name: name.toLowerCase(), attrs: a, cls: (a.class ?? "").split(/\s+/).filter(Boolean), kids: [], parent, style: readStyle(a.style ?? ""), text: "", memo: {}}
      parent?.kids.push(e); return e
    }
    this.root = el("div", out.editor, null); el("div", {class: "cm-announced", "aria-live": "polite"}, this.root)
    this.scroller = el("div", {class: "cm-scroller", tabindex: "-1"}, this.root)
    const content = this.contentEl = el("div", out.content, this.scroller)
    // the facets' own texts, not the text the browser writes back
    const joined = (vals: any[] | undefined, own: string) => [own, ...(vals ?? []).slice().reverse().map(v => v.style)].filter(Boolean).join(";")
    this.root.style = readStyle(joined(p.editor, "")); content.style = readStyle(joined(p.content, "tab-size: 4"))
    const walk = (t: any, parent: El) => {
      if ("text" in t) { for (let a: El | null = parent; a; a = a.parent) a.text += t.text; return }
      // the widget buffers cm6 draws beside an inline widget (buildtile.ts): places are counted with them (design.md §6.6)
      if ("widget" in t && !t.flags.includes("B")) el("img", {class: "cm-widgetBuffer"}, parent)
      const e = "line" in t ? el("div", t.line, parent) : "mark" in t ? el(t.mark, t.attrs, parent) : "wrapper" in t ? el(t.wrapper, t.attrs, parent) : el(p.widget!.tag, {contenteditable: "false"}, parent)
      for (const c of t.children ?? []) walk(c, e)
    }
    for (const t of out.tiles) walk(t, content)
    if (this.root.cls.includes("cm-focused")) content.focus = true
    if (p.pointer) { let e: El | null = content; while (e!.kids.length) e = e!.kids[0]; for (; e; e = e.parent) { e.hover = true; if (p.pointer == "active") e.active = true } }
    p.exts.forEach((x, i) => { if (x.kind == "theme") this.root.cls.push("T" + i) })
    // the modules: the core base theme, then the facet's from the last to the first (editorview.ts:582)
    const rank = (x: Ext) => x.kind == "baseTheme" ? 0 : LEVELS.indexOf(x.prec ?? "default"), order = p.exts.map((x, i) => ({x, i})).sort((a, b) => rank(b.x) - rank(a.x) || a.i - b.i).reverse()
    this.take((baseTheme as any).rules, -1, -1)
    order.forEach(({x, i}, k) => this.take((x.kind == "theme" ? buildTheme(".T" + i, x.spec) : buildTheme("." + baseThemeID, x.spec, lightDarkIDs) as any).rules, i, k))
  }
  take(texts: string[], mod: number, ord: number, medium: string | null = null) {
    for (const t of texts) {
      const j = t.indexOf(" {"), head = t.slice(0, j), body = t.slice(j + 2, -1)
      if (head[0] == "@") {
        if (body.includes("{")) this.take(body.match(/[^{}]+\{[^{}]*\}/g)!.map(s => s.trim()), mod, ord, head)
        else this.rules.push({sels: [parseSel(".cm-editor")], decls: readStyle(body), medium: head + " direct", mod, ord, text: head, order: this.rules.length})
        continue
      }
      const sels = splitList(head).map(s => { try { return parseSel(s) } catch (e) { if (e !== NONE) throw e; return null } })
      this.rules.push({sels, decls: readStyle(body), medium, mod, ord, text: head, order: this.rules.length})
    }
  }
  ua(e: El): Decl[] {
    const D: Record<string, string> = {b: "font-weight: bolder", strong: "font-weight: bolder", i: "font-style: italic", u: "text-decoration-line: underline", s: "text-decoration-line: line-through", code: "font-family: monospace", mark: "color: black; background-color: yellow", div: "display: block"}
    const as: Record<string, string> = {em: "i", cite: "i", var: "i", dfn: "i", ins: "u", strike: "s", del: "s", kbd: "code", samp: "code", tt: "code", section: "div", article: "div", aside: "div", header: "div", footer: "div", nav: "div", main: "div"}
    const r = readStyle(D[as[e.name] ?? e.name] ?? "")
    if (/^(small|sub|sup|big)$/.test(e.name)) r.push({prop: "font-size", text: "", imp: false, v: {times: e.name == "big" ? 1.2 : 1 / 1.2}})
    if (e.name == "sub" || e.name == "sup") r.push(...readStyle("vertical-align: " + (e.name == "sub" ? "sub" : "super")))
    return r
  }
  /** The declaration that wins `prop` on the element (or its pseudo-element), or null. */
  winner(e: El, pseudo: string | undefined, prop: string, W: Wrong): {v: Val, el: El} | null {
    let props = [prop]
    const m = /^(margin-)?(left|right)$/.exec(prop)
    if (m && !pseudo) {
      const rtl = this.value(e, undefined, "direction", W).kw == "rtl" && !W.has("inlineLtr"), start = (m[2] == "left") != rtl
      props.push((m[1] ?? "inset-") + "inline-" + (start ? "start" : "end"))
    }
    let best: {key: number[], v: Val} | null = null
    const offer = (key: number[], d: Decl, i: number) => {
      if (!props.includes(d.prop)) return
      if (d.v == null && !W.has("badReplaces")) return
      const inl = d.prop == prop ? 0 : 1
      key = [W.has("noImportance") ? 0 : +d.imp, ...(W.has("inlineWeak") ? [1 - inl] : W.has("inlineStrong") ? [inl] : [0]), ...key, W.has("firstRepeated") ? -i : i]
      if (!best || cmp(key, best.key) > 0) best = {key, v: d.v ?? {unset: true}}
    }
    if (!pseudo && !W.has("noElementLook")) {
      const top = W.has("lookOverThemes") ? 9 : -1
      this.ua(e).forEach((d, i) => offer([top, 0, 0, 0, 0, 0], d, i))
      const dir = W.has("dirCase") ? e.attrs.dir : e.attrs.dir?.toLowerCase()
      if (dir == "ltr" || dir == "rtl" || dir == "auto") {
        offer([top, 0, 0, 0, 0, 0], {prop: "unicode-bidi", text: "", imp: false, v: {kw: "isolate"}}, 0)
        offer([top, 0, 0, 0, 0, 0], {prop: "direction", text: "", imp: false, v: {kw: dir == "auto" ? (/^[^A-Za-z\u00c0-\u024f\ud835\u0590-\u05ff]*[\u0590-\u05ff]/.test(e.text) ? "rtl" : "ltr") : dir}}, 0)
      }
    }
    for (const r of this.rules) {
      if (r.medium) {
        const direct = / direct$/.test(r.medium)
        if (direct ? !W.has("directApplies") : !(/^@media (screen|all)$/.test(r.medium) ? !W.has("mediaNever") : W.has("mediaAlways") && /print/.test(r.medium))) continue
      }
      if (W.has("listDropped") && r.sels.includes(null)) continue
      let got: number[] | null = null
      const hit = r.sels.filter((s): s is Sel => !!s && ((s[s.length - 1].c.pseudo ?? undefined) == pseudo || W.has("pseudoMixed") && !s[s.length - 1].c.pseudo || W.has("pseudoOnElement") && !pseudo) && matches(s, e))
      if (!hit.length) continue
      const count = W.has("listWhole") ? r.sels.filter((s): s is Sel => !!s) : hit
      for (const s of count) { const q = specificity(s, W, e); if (!got || (W.has("listFirst") ? false : cmp(q, got) > 0)) got = q }
      let spec = got!, ord = r.order
      if (this.p.nested && r.decls.some(d => this.p.nested!.includes(d.text))) {  // a nested rule and its parent's, the rule after it in the module
        const par = this.rules.find(x => x.mod == r.mod && x.order > r.order && x.sels[0] && matches(x.sels[0], e))
        if (par && W.has("nestedAsParent")) spec = specificity(par.sels[0]!, W, e)
        if (par && W.has("nestedLast")) ord = par.order + 0.5
      }
      if (W.has("specificityIgnored")) spec = [0, 0]
      let mod = r.ord
      if (W.has("precedenceIgnored") && r.mod >= 0) mod = this.p.exts.length - r.mod
      const place = W.has("orderReversed") ? [-mod, -ord] : [mod, ord]
      r.decls.forEach((d, i) => offer([0, 0, ...spec, ...place], d, i))
    }
    if (!pseudo) {
      const own = W.has("shorthandKeeps") ? readStyle(this.styleText(e), true) : e.style, at = W.has("attributeWeakest") ? [0, -1] : [0, 1]
      own.forEach((d, i) => { const key = [...at, 0, 0, 0, 0]; if (W.has("attributeStrongest")) offer(key, {...d, imp: true}, i + 1e6); else offer(key, W.has("attributeImportanceIgnored") ? {...d, imp: false} : d, i) })
    }
    return best && {v: (best as any).v, el: e}
  }
  styleText(e: El) { return e == this.root ? (this.p.editor ?? []).slice().reverse().map(v => v.style).filter(Boolean).join(";") : e == this.contentEl ? ["tab-size: 4", ...(this.p.content ?? []).slice().reverse().map(v => v.style)].filter(Boolean).join(";") : e.attrs.style ?? "" }
  /** The resolved value (design.md §5.4 "What it gives"). */
  value(e: El | null, pseudo: string | undefined, prop: string, W: Wrong): Val {
    const def = DEFS[prop]
    if (!e) return this.fin(prop, def.init, null, undefined, W)
    const key = [...W].join() + "|" + (pseudo ?? "") + "|" + prop
    if (key in e.memo) return e.memo[key]
    // a pseudo-element inherits from its element; ::selection from the parent's ::selection
    const up = () => pseudo == "::selection" && !W.has("selectionFromElement") ? (e.parent ? this.value(e.parent, pseudo, prop, W) : {none: true}) : pseudo ? this.value(e, undefined, prop, W) : this.value(e.parent, undefined, prop, W)
    const w = this.winner(e, pseudo, prop, W)
    let v: Val = w?.v
    const inh = def.inh || pseudo == "::selection"
    if (v?.inherit && W.has("inheritIgnored")) v = {initial: true}
    else if (v?.initial && W.has("initialAsUnset")) v = undefined
    if (v?.unset) v = undefined
    let r = !v ? (inh ? up() : this.fin(prop, def.init, e, pseudo, W)) : v.inherit ? up() : this.fin(prop, v.initial ? def.init : v, e, pseudo, W)
    // a width is 0 on a piece whose own style is none, an inherited one too
    const m = /^(border-\w+|outline)-width$/.exec(prop)
    if (m && r.u && !W.has("widthWithoutStyle") && this.value(e, pseudo, m[1] + "-style", W).kw == "none") r = {n: 0, u: "px"}
    return e.memo[key] = r
  }
  px(v: Val, size: number): Val {
    if (v.min) { const l = v.min.map((x: Val) => this.px(x, size)); return l.some((x: Val) => x.u == "%") ? {min: l} : {n: Math.min(...l.map((x: Val) => x.n)), u: "px"} }
    return v.u == "em" ? {n: v.n * size, u: "px"} : v.u == "vw" ? {n: v.n * 8, u: "px"} : v.u == "vh" ? {n: v.n * 6, u: "px"} : v
  }
  fin(prop: string, v: Val, e: El | null, pseudo: string | undefined, W: Wrong): Val {
    const parent = e ? pseudo ? e : e.parent : null
    if (v.cur) return prop == "color" ? (parent ? this.value(parent, undefined, "color", W) : v) : this.value(W.has("currentFromParent") ? parent : e, W.has("currentFromParent") ? undefined : pseudo, "color", W)
    if (prop == "font-weight" && v.kw) {
      const b = this.value(parent, undefined, prop, W).num
      if (W.has("bolderOnce")) return {num: v.kw == "bolder" ? 700 : 100}
      return {num: v.kw == "bolder" ? (b < 350 ? 400 : b < 550 ? 700 : Math.max(b, 900)) : b < 550 ? Math.min(b, 100) : b < 750 ? 400 : 700}
    }
    if (prop == "font-size") {
      const b = parent ? this.value(parent, undefined, prop, W).n : 16, size = W.has("sizeOfRoot") ? 16 : b
      const one = (x: Val): number => x.min ? Math.min(...x.min.map(one)) : x.u == "%" ? x.n / 100 * size : this.px(x, size).n
      return {n: v.times ? v.times * size : one(v), u: "px"}
    }
    if (v.u || v.min) {
      const size = this.value(W.has("emOfParent") ? parent : e, W.has("emOfParent") ? undefined : pseudo, "font-size", W)?.n ?? 16
      return this.px(v, size)
    }
    if (prop == "line-height" && v.num != null && W.has("factorAsLength")) return {n: v.num * this.value(e, pseudo, "font-size", W).n, u: "px"}
    return v
  }
  /** The value as Chromium's getComputedStyle writes it; null where the model has no text for it. */
  read(r: Read, W: Wrong = new Set): string | null {
    const s = parseSel(r.sel), found: El[] = [], go = (e: El) => { if (e != this.root && matches(s, e)) found.push(e); e.kids.forEach(go) }
    go(this.root)
    const e = found[r.index ?? 0]
    if (!e) throw new Error(`gen-fix-3: the model finds no ${r.sel} in ${this.p.name}`)
    const v = this.value(e, r.pseudo, r.prop, W), f = (n: number) => String(Number(n.toPrecision(6)))
    if (v.name || v.none) return null
    if (v.c) { const a = v.c[3], a2 = Math.round(a * 100) / 100; return a == 1 ? `rgb(${v.c.slice(0, 3).join(", ")})` : `rgba(${v.c.slice(0, 3).join(", ")}, ${Math.round(a2 * 255) == Math.round(a * 255) ? a2 : Math.round(a * 1000) / 1000})` }
    if (r.prop == "line-height" && v.num != null) return f(v.num * this.value(e, r.pseudo, "font-size", W).n) + "px"
    if (v.num != null) return f(v.num)
    if (v.kw == "auto" && /^(top|right|bottom|left)$/.test(r.prop)) return null  // the page gives layout's value
    if (v.kw == "auto" && r.prop == "caret-color") return this.read({...r, prop: "color"}, W)  // Chromium writes the text's color
    if (v.kw != null) return v.kw
    if (v.min) return null
    if (r.prop == "letter-spacing" && v.n == 0) return "normal"  // how Chromium writes it
    return f(v.n) + v.u
  }
}
/** A comma list cut outside parentheses, brackets and quotes. */
function splitList(t: string): string[] {
  const r = [""]; let depth = 0, q = ""
  for (const c of t) { if (q) { if (c == q) q = "" } else if (/["']/.test(c)) q = c; else if (/[([]/.test(c)) depth++; else if (/[)\]]/.test(c)) depth--; if (c == "," && !depth && !q) r.push(""); else r[r.length - 1] += c }
  return r.map(s => s.trim())
}

// ---- which behavior a program shows: per behavior, the ways a resolver may be wrong that its rule excludes
const B = (n: number) => `view.EditorView.mountStyles.B${n}`
const WRONG: Record<string, number> = {
  noImportance: 7, specificityIgnored: 8, nestedAsParent: 8, listWhole: 9, listFirst: 9, isNone: 9, isPseudoClass: 9, isMatched: 9, notNone: 9, notPseudoClass: 9,
  orderReversed: 10, precedenceIgnored: 10, nestedLast: 10, pseudoMixed: 11, pseudoOnElement: 11, selectionFromElement: 11, emOfParent: 12, sizeOfRoot: 12, factorAsLength: 13, bolderOnce: 14, currentFromParent: 15,
  inheritIgnored: 16, initialAsUnset: 16, widthWithoutStyle: 17, badReplaces: 18, inlineLtr: 19, inlineWeak: 19, inlineStrong: 19, attributeWeakest: 20, attributeStrongest: 20, attributeImportanceIgnored: 20,
  firstRepeated: 21, shorthandKeeps: 21, noElementLook: 23, lookOverThemes: 23, dirCase: 24, mediaNever: 25, mediaAlways: 25, directApplies: 26, listDropped: 27,
}
/** The behaviors a group's programs are drawn for; each program names those of them its values show, or the first. */
const GROUP: Record<string, number[]> = {winner: [7, 8, 9, 10, 11], em: [12], lineHeight: [13], lineHeightPercent: [28], bolder: [14], currentColor: [15], currentColorInherited: [29], inheritInitial: [16], borderNone: [17], noneWidth: [30],
  borderFraction: [31], notAllowed: [18], negativeOther: [32], inline: [19], styleRules: [20], styleShorthand: [21], styleText: [21], styleUnclosed: [33], color: [22], colorNames: [22], elements: [23], dir: [24], media: [25], mediaAmp: [26], has: [27], whiteSpace: [34], blockBidi: [35]}

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "render"})
  const engine = await b.stamp("linux")
  const inputs = programs.map(p => ({...build(p), engine}))
  const outputs = await Promise.all(inputs.map(i => b.run(encode(i), 60000)))
  await b.close()
  const write = fixtureWriter(FIXTURES, !!process.env.FIX3_OUT)
  const shown: Record<string, Set<string>> = Object.fromEntries(Object.keys(WRONG).map(w => [w, new Set<string>()]))
  const only = new Set<string>(), pseudo: Record<string, Set<string>> = {}, differ: string[] = [], groups: Record<string, number> = {}, item1: Record<string, Set<string>> = {}
  let values = 0, unread = 0, outside = 0
  programs.forEach((p, n) => {
    const id = "F" + String(FIRST_ID + n).padStart(4, "0"), out = outputs[n]
    if (!out.ok) throw new Error(`gen-fix-3: ${id} ${p.name}: ${JSON.stringify(out)}`)
    groups[p.group] = (groups[p.group] ?? 0) + 1
    const model = new Model(p, out.ok), here = new Set<number>(), bad = new Set<string>()
    for (const r of p.reads) {
      const key = readKey(r), page = out.ok.computed[key]
      if (p.outside?.includes(key)) { outside++; continue }
      const mine = model.read(r)
      if (mine == null) { unread++; if (process.env.FIX3_OUT && !/^S.color/.test(p.name)) console.log(`  unread ${id} ${p.name} ${key}: page ${page}`); continue }
      values++
      if (mine != page) { differ.push(`${id} ${p.name} ${key}: page ${page}, design.md 5 ${mine}`); bad.add(key); continue }
      for (const w of Object.keys(WRONG)) if (model.read(r, new Set([w])) != page) {
        shown[w].add(id); here.add(WRONG[w])
        if (p.group == "winner") { (item1[w] ??= new Set).add(id); if (r.pseudo) (pseudo[w] ??= new Set).add(id) }
      }
      if (p.group == "winner" && model.read(r, new Set(["orderReversed"])) != page && model.read(r, new Set(["noImportance", "specificityIgnored"])) == page) { only.add(id); if (r.pseudo) (pseudo.only ??= new Set).add(id) }
    }
    const own = GROUP[p.group].filter(x => here.has(x))
    write(ITEM, (own.length ? own : GROUP[p.group].slice(0, 1)).map(B), inputs[n], out, id)
    if (!own.length && !/^style(Shorthand|Text)|^elements|^dir/.test(p.group) && Object.values(WRONG).includes(GROUP[p.group][0])) console.log(`  shows no named rule: ${id} ${p.name}`)
  })
  const c = (w: string) => `${w} ${item1[w]?.size ?? 0} (pseudo-elements ${pseudo[w]?.size ?? 0})`
  console.log(`render gen-fix-3: ${programs.length} fixtures, F${FIRST_ID} to F${FIRST_ID + programs.length - 1}; ${JSON.stringify(groups)}`)
  console.log(`item 1, of ${groups.winner} programs, those where a value turns on: ${Object.keys(WRONG).filter(w => WRONG[w] <= 11).map(c).join("; ")}; order alone ${only.size} (pseudo-elements ${pseudo.only?.size ?? 0})`)
  console.log(`all programs, by the wrong rule that would give another value: ${Object.keys(WRONG).map(w => w + " " + shown[w].size).join(", ")}`)
  console.log(`values compared with design.md 5: ${values}; colors by name, and values §5 leaves to the surface: ${unread}; of a selector outside §5.3: ${outside}; different: ${differ.length}`)
  for (const d of differ) console.log("  " + d)
}
main().catch(e => { console.error(e); process.exit(1) })
