// Generator of chunk `render` (ferrum-view), the combinations rollout (docs/parity/ferrum-view/cards/spec-auditor.md
// "render combination generator"; docs/parity/ferrum-view/plan.md "S4, combinations rollout"; M131 of
// docs/decisions/method.md): programs that each draw several of the features the units of the tile pipeline read
// (mirrors/cm6/view/src/buildtile.ts, docview.ts and tile.ts), with the attributes and classes of attributes.ts and
// theme.ts among them, at once, on a short document where the drawn features meet at one position (the focal
// position), then a sequence of 2 to 6 of the chunk's actions and reads of their results. Each fixture has item_id null
// and behaviors []: no behavior row reads it. It appends to docs/parity/ferrum-view/fixtures/render.jsonl after
// gen-fix-s2.ts's F1069 (fixtureWriter(path, false), ids from F1070); oracle/cm6/order.json runs it last in `render`'s
// list. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/render/gen-combo.ts
// With COMBO_OUT=<file> it writes a new file there instead (the same ids), for a run with ORACLE_SEED_SALT set that
// must leave fixtures/render.jsonl alone. At its end it prints, for the section's known pair (a destroyed view and an
// update after it, as view.EditorView.updateAttrs.B5 in docs/parity/ferrum-view/raw/behaviors.jsonl states it), the
// ids of the programs that have it, read from each program's input and output:
//   P1 a destroy action whose step did not throw, followed (not necessarily at once) by an action that dispatches a
//      transaction (insert, replace, delete, select, decoSet, wrapperSet, reconfigure, changeAndDeco), calls
//      view.update([]) (update) or view.setState (setState), whose step did not throw;
//   P2 P1 with a function source of contentAttributes or editorAttributes installed (ext.attrsFn), whose calls the
//      log records (the calls B5 says a destroyed view does not make).
//
// Each fixture is a program of interp.ts (its header documents every op; this run added decoField.read and
// wrapperField.read), run in the linux page of tools/cm6/browser.ts, each program in a fresh document and realm, so
// cm6's module state (browser.ts's flags, theme.ts's class names, style-mod's counter) starts as a page load leaves it.
// Each action runs inside a `try` (mode okValueOrError), so that a step that throws records its error and the program
// goes on; the geometric and tile reads after it each run inside a `capture`, so that one read that throws (a
// destroyed view's) leaves the others recorded.
//
// Seed: 20261280 (rng of @harness/lib, reseeded by ORACLE_SEED_SALT): each program draws from rng(SEED + its index).
// Count: COUNT (200) programs, F1070 to F1269, checked at the end.
// Draws per program (each independent unless said):
//   browser flags (browser.set before the mount): none (0.78), gecko true with chrome false (0.12), safari true with
//     chrome false (0.10) (docview.ts:94, :142, :188, :216; tile.ts:414, :424 read them);
//   the document: 1 to 4 lines of 0 to 5 characters of one text class (variant): "ascii" (letters and a space), "bmp"
//     (é, 中, ß), "astral" (U+1D400, U+1F600 among letters), "rtl" (Hebrew letters and a space), "combining" (e and
//     U+0301), "tab" (tabs among letters), "mixed" (the characters of all of them); a line is empty with chance 0.25;
//   the separator: "\n" (0.45); "\r\n" with EditorState.lineSeparator "\r\n" (0.25); "\r\n" written into the document
//     with no lineSeparator (0.15: cm6 splits it); a lone "\r" (0.15);
//   a tall document (0.12): 120 lines "line <i>" after the drawn lines and the editor 150 px high (editorAttributes
//     style), so that the viewport ends inside the document and block gaps are drawn; the drawn features stay on the
//     drawn lines;
//   the focal position: a character boundary of the drawn lines; every drawn position is a boundary within three
//     boundaries of it (the separator's two units never split);
//   extensions, each with its chance: allowMultipleSelections (0.5); lineWrapping (0.3); a narrow editor
//     (EditorView.theme "&" width 90px, 0.3); a theme giving the class "big" a font size of 24px (0.3); a dark theme
//     (EditorView.theme with dark: true, 0.15); a base theme with &light and &dark rules (0.15); perLineTextDirection
//     (0.2); drawSelection (0.2); tabSize 2 or 8 (0.15); readOnly (0.1); editable false (0.1); editorAttributes as a
//     value (0.25) and contentAttributes as a value (0.25), each drawn from a list of classes, data attributes, dir
//     and style values; ext.attrsFn (0.4), a function source of contentAttributes or editorAttributes returning one of
//     null, undefined, false, "", 0 or {"data-lines": <line count>}; a compartment (0.35) holding one of lineWrapping,
//     a theme, an attributes value, perLineTextDirection or nothing;
//   decorations, each set held in its own field of decoField.make (a StateField mapped through each transaction's
//     changes, Q188), read with decoField.read after each action: field fA (0.55) with 1 or 2 marks (class m1, m2 or
//     big; tagName em or the default; attributes title, class, style or dir; inclusive; bidiIsolate 0 or 1 with
//     chance 0.15) and 0 to 2 line decorations at the focal line's start (class big, ln or none; attributes dir rtl,
//     data-l or style) (a mark only when the drawn lines have two boundaries, since a mark may not be empty); field
//     fB (0.5) with 1 or 2 inline widgets (point widgets of side -1 or 1, cls inline, other or hidden, accepting
//     updateDOM with chance 0.3, or a replaced range holding a widget, inclusive with chance 0.3), a replace without
//     widget (0.25) (a replaced range, with or without widget, only when the document is not empty, since a
//     non-inclusive replace may not be empty; with an empty document the widget is a point widget), a block widget at the focal line's start (side -1) or end (side 1) (0.25), and a block replace of
//     the focal line (0.12, only when that line is not empty, since a non-inclusive replace may not be empty);
//   block wrappers (0.25): a field of wrapperField.make holding 1 or 2 BlockWrapper ranges (tagName section or aside,
//     a class, rank 10 or 60 or the default) between drawn positions, read with wrapperField.read after each action;
//   the selection: 1 to 3 ranges (cursors with chance 0.5 each), its main index drawn, dispatched after the mount;
//     focus (0.6);
//   the actions: 2 to 6, each one of insert (a drawn text at a drawn position), replace, delete, select (1 to 3 ranges,
//     scrollIntoView with chance 0.3), decoSet (the effect of fA or fB replacing its set by one drawn on the current
//     document), changeAndDeco (a change and such an effect in one transaction, the effect's set drawn on the document
//     after the change), wrapperSet, reconfigure (the compartment's effect, giving it another value of its list),
//     measure (the clock moved 20 ms), scroll (scrollTop 0, 300 or 3000, then 20 ms), resize (the editor's width
//     150px, 60px or 400px, requestMeasure, then 20 ms), setState (a new state of the first document and the same
//     extensions), update (view.update([])), destroy, focus, blur. A program draws decoSet and changeAndDeco only when
//     it has fA or fB, wrapperSet only with block wrappers, reconfigure only with a compartment (conditions that keep
//     the program valid). The generator applies each change to its own copy of the document (cm6's splitting: on
//     "\r\n" alone under lineSeparator "\r\n", else on \r\n?|\n), maps the focal position through it and draws every
//     later position on that copy; setState resets the copy to the first document.
// Each action's record: its kind (a label), the document (view.docText), the selection (view.selectionRanges), the
// tile tree (view.tiles) and view.contentDOM's HTML (view.html), the attributes of view.dom and view.contentDOM
// (view.attrs), view.themeClasses, view.viewport, view.hasFocus, coordsAtPos at a drawn position and side, the log
// taken (log.take: the attrsFn calls and the widgets' toDOM, updateDOM and destroy calls), and the ranges each field
// holds (decoField.read, wrapperField.read).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: empty lines, an empty document (every line empty), an empty insert (a delete), an attrsFn returning
//     null, undefined, false, "" or 0, a compartment holding nothing;
//   single element / many: one to three ranges, one or two marks, line decorations, widgets and wrappers, two to six
//     actions;
//   equal and duplicate elements: widgets of one key in a set and its replacement (eq true: the tile kept or updated
//     by updateDOM), two line decorations on one line, ranges drawn at the same position (merged by cm6);
//   adjacent, overlapping, nested: marks, widgets, replaced ranges, block decorations, wrappers and selections drawn
//     within three boundaries of one position, so they touch, overlap or nest;
//   unsorted input: ranges with anchor after head, a main index other than the first; decoration sets are given to
//     Decoration.set with sort true;
//   boundaries: the document's start and end, line starts and ends, the viewport's end in a tall document;
//   consumer and extreme values: the facets' values the chunk's fixtures use (the attribute values, a theme, dark and
//     base themes, block wrappers of rank 10 and 60), the browser flags of other engines;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the variants above; "\r\n" and lone "\r" separators; "\r\n",
//     "\r" and "\n" inside inserted text; tabs;
//   100 times the typical size: not applicable (the generator crosses features on short documents where they meet;
//     the tall document reaches the viewport's edge, not size).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng} from "@harness/lib"

const FIXTURES = process.env.COMBO_OUT || "docs/parity/ferrum-view/fixtures/render.jsonl"
const SEED = 20261280
const FIRST_ID = 1070
const COUNT = 200

// --- program builders
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const LOG = $("log")
const adv = (ms: number) => op("clock.advance", {ms})
const rec = (o: any) => op("record", {of: o})
const label = (text: string) => op("label", {text})
const cap = (e: any) => op("capture", {do: e})

const CLASSES: Record<string, string[]> = {
  ascii: ["a", "b", "c", " "],
  bmp: ["é", "中", "ß", "a"],
  astral: ["\u{1D400}", "\u{1F600}", "a", "b"],
  rtl: ["\u05D0", "\u05D1", "\u05D2", " "],
  combining: ["e", "\u0301", "a", " "],
  tab: ["\t", "a", "b", "\t"],
}
CLASSES.mixed = [...new Set(Object.values(CLASSES).flat())]
const VARIANTS = Object.keys(CLASSES)
const TEXTS = ["x", "p\nq", "p\r\nq", "a\rb", "\u{1D400}", "é", "\u05D0\u05D1", "\t", "e\u0301", "\n", "zz"]
const EDITOR_ATTRS = [{class: "ea"}, {class: "eb", "data-e": "1"}, {dir: "rtl"}, {style: "font-size: 18px"}]
const CONTENT_ATTRS = [{class: "ca"}, {spellcheck: "true", "aria-label": "ed"}, {style: "direction: rtl"}, {dir: "rtl"}, {class: "cb", "data-x": "1"}]
const ATTRS_RETURNS = ["null", "undefined", "false", "empty", "zero", "lines"]
const MARK_ATTRS = [{title: "t"}, {class: "mc"}, {style: "font-weight: bold"}, {dir: "rtl"}]
const LINE_ATTRS = [{dir: "rtl"}, {"data-l": "x"}, {style: "color: red"}]

/** A copy of cm6's document as its lines, with the splitting of the program's line separator. */
class Doc {
  constructor(public lines: string[], readonly crlfFacet: boolean) {}
  split(text: string) { return this.crlfFacet ? text.split("\r\n") : text.split(/\r\n?|\n/) }
  get length() { return this.lines.reduce((n, l) => n + l.length, 0) + this.lines.length - 1 }
  lineStart(i: number) { let at = 0; for (let j = 0; j < i; j++) at += this.lines[j].length + 1; return at }
  lineAt(pos: number) { let at = 0; for (let i = 0; i < this.lines.length; i++) { if (pos <= at + this.lines[i].length) return i; at += this.lines[i].length + 1 } return this.lines.length - 1 }
  /** The character boundaries (UTF-16 offsets, a code point never split) of lines 0 to upTo - 1. */
  bounds(upTo = this.lines.length) {
    const out: number[] = []
    let at = 0
    for (let i = 0; i < upTo; i++) {
      let o = 0
      for (const ch of this.lines[i]) { out.push(at + o); o += ch.length }
      out.push(at + this.lines[i].length)
      at += this.lines[i].length + 1
    }
    return out
  }
  /** Applies a change; returns the inserted length. */
  apply(from: number, to: number, insert: string) {
    const l1 = this.lineAt(from), c1 = from - this.lineStart(l1), l2 = this.lineAt(to), c2 = to - this.lineStart(l2)
    const ins = this.split(insert)
    const pre = this.lines[l1].slice(0, c1), post = this.lines[l2].slice(c2)
    const mid = ins.slice()
    mid[0] = pre + mid[0]; mid[mid.length - 1] = mid[mid.length - 1] + post
    this.lines.splice(l1, l2 - l1 + 1, ...mid)
    return ins.reduce((n, l) => n + l.length, 0) + ins.length - 1
  }
}

/** One program drawn from rng(SEED + index); `meta` keeps what the properties read from the input. */
function program(index: number) {
  const R = rng(SEED + index)
  const flagDraw = R.next()
  const flags = flagDraw < 0.78 ? null : flagDraw < 0.9 ? "gecko" : "safari"
  const variant = R.pick(VARIANTS), alphabet = CLASSES[variant]
  const nLines = 1 + R.int(4)
  const drawn: string[] = []
  for (let i = 0; i < nLines; i++) {
    let s = ""
    if (!R.chance(0.25)) { const n = 1 + R.int(5); for (let j = 0; j < n; j++) s += R.pick(alphabet) }
    drawn.push(s)
  }
  const sepDraw = R.next()
  const sepKind = sepDraw < 0.45 ? "lf" : sepDraw < 0.7 ? "crlf-facet" : sepDraw < 0.85 ? "crlf-text" : "cr"
  const written = sepKind == "lf" ? "\n" : sepKind == "cr" ? "\r" : "\r\n"
  const tall = R.chance(0.12)
  const allLines = tall ? [...drawn, ...Array.from({length: 120}, (_, i) => "line " + i)] : drawn
  const docText = allLines.join(written)
  const doc = new Doc(allLines.slice(), sepKind == "crlf-facet")
  const first = allLines.slice()

  let focal = R.pick(doc.bounds(nLines))
  const fIndex = () => { const b = doc.bounds(); let k = b.indexOf(focal); if (k < 0) k = b.findIndex(x => x >= focal); return {b, k: k < 0 ? b.length - 1 : k} }
  const near = () => { const {b, k} = fIndex(); return b[Math.min(b.length - 1, Math.max(0, k - 3 + R.int(7)))] }
  const pair = (): [number, number] => {
    let a = near(), c = near()
    if (a == c) { const {b} = fIndex(); const k = b.indexOf(a); c = b[k + 1 < b.length ? k + 1 : Math.max(0, k - 1)] }
    return [a, c]
  }
  const sorted = (x: [number, number]): [number, number] => x[0] <= x[1] ? x : [x[1], x[0]]
  const nonEmpty = () => doc.length > 0
  const focalLine = () => doc.lineAt(focal)
  const lineStart = () => doc.lineStart(focalLine())
  const lineEnd = () => lineStart() + doc.lines[focalLine()].length
  const mapFocal = (from: number, to: number, len: number) => {
    if (focal <= from) return
    focal = focal >= to ? focal + len - (to - from) : from
  }

  const feats: string[] = [sepKind]
  if (tall) feats.push("tall")
  const pre: any[] = [st("log", op("list", {of: []}))]
  const extNames: string[] = []
  const ext = (name: string, e: any) => { pre.push(st(name, e)); extNames.push(name) }
  if (flags == "gecko") { pre.push(op("browser.set", {gecko: true, chrome: false})); feats.push("gecko") }
  if (flags == "safari") { pre.push(op("browser.set", {safari: true, chrome: false})); feats.push("safari") }
  if (sepKind == "crlf-facet") ext("xSep", op("ext.lineSeparator", {sep: "\r\n"}))
  if (tall) ext("xTall", op("ext.facet", {facet: "editorAttributes", value: {style: "height: 150px"}}))
  if (R.chance(0.5)) { ext("xMulti", op("ext.allowMultiple")); feats.push("allowMultiple") }
  if (R.chance(0.3)) { ext("xWrap", op("ext.lineWrapping")); feats.push("lineWrapping") }
  if (R.chance(0.3)) { ext("xNarrow", op("ext.theme", {spec: {"&": {width: "90px"}}})); feats.push("narrow") }
  if (R.chance(0.3)) { ext("xBig", op("ext.theme", {spec: {".big": {fontSize: "24px"}}})); feats.push("bigTheme") }
  if (R.chance(0.15)) { ext("xDark", op("ext.theme", {spec: {"&": {color: "white"}, ".cm-content": {caretColor: "red"}}, options: {dark: true}})); feats.push("darkTheme") }
  if (R.chance(0.15)) { ext("xBase", op("ext.baseTheme", {spec: {"&light .cm-line": {paddingLeft: "3px"}, "&dark .cm-line": {paddingLeft: "5px"}}})); feats.push("baseTheme") }
  if (R.chance(0.2)) { ext("xPerLine", op("ext.perLineTextDirection")); feats.push("perLineTextDirection") }
  if (R.chance(0.2)) { ext("xDrawSel", op("ext.drawSelection")); feats.push("drawSelection") }
  if (R.chance(0.15)) { ext("xTab", op("ext.tabSize", {size: R.pick([2, 8])})); feats.push("tabSize") }
  if (R.chance(0.1)) { ext("xRO", op("ext.readOnly")); feats.push("readOnly") }
  if (R.chance(0.1)) { ext("xEditable", op("ext.editable", {value: false})); feats.push("editableFalse") }
  if (R.chance(0.25)) { ext("xEdAttrs", op("ext.facet", {facet: "editorAttributes", value: R.pick(EDITOR_ATTRS)})); feats.push("editorAttributes") }
  if (R.chance(0.25)) { ext("xCtAttrs", op("ext.facet", {facet: "contentAttributes", value: R.pick(CONTENT_ATTRS)})); feats.push("contentAttributes") }
  const attrsFn = R.chance(0.4)
  if (attrsFn) {
    const facet = R.pick(["contentAttributes", "editorAttributes"])
    ext("xAttrsFn", op("ext.attrsFn", {facet, log: LOG, name: facet == "contentAttributes" ? "contentFn" : "editorFn", returns: R.pick(ATTRS_RETURNS)}))
    feats.push("attrsFn")
  }
  const compValues = [() => op("ext.lineWrapping"), () => op("ext.theme", {spec: {".cm-line": {letterSpacing: "2px"}}}),
    () => op("ext.facet", {facet: R.pick(["contentAttributes", "editorAttributes"]), value: R.pick([...EDITOR_ATTRS, ...CONTENT_ATTRS])}),
    () => op("ext.perLineTextDirection"), () => []]
  const comp = R.chance(0.35)
  if (comp) {
    pre.push(st("comp", op("compartment.make")))
    ext("xComp", op("compartment.of", {comp: $("comp"), ext: R.pick(compValues)()}))
    feats.push("compartment")
  }

  // decorations: each set in its own mapped field (decoField.make, Q188)
  let wnum = 0
  const widget = (cls: string) => {
    const name = "w" + (wnum++), key = R.chance(0.3) && wnum > 1 ? "w" + R.int(wnum - 1) : name
    const spec: any = {log: LOG, cls, name}
    if (key != name) spec.key = key
    if (R.chance(0.3)) spec.accepts = true
    return op("widget.make", spec)
  }
  const drawA = () => {
    const ranges: any[] = []
    if (nonEmpty()) {
      const n = 1 + R.int(2)
      for (let i = 0; i < n; i++) {
        const spec: any = {class: R.pick(["m1", "m2", "big"])}
        if (R.chance(0.3)) spec.tagName = "em"
        if (R.chance(0.4)) spec.attributes = R.pick(MARK_ATTRS)
        if (R.chance(0.3)) spec.inclusive = true
        if (R.chance(0.15)) spec.bidiIsolate = R.pick([0, 1])
        const [f, t] = sorted(pair())
        ranges.push(op("deco.range", {of: op("deco.mark", {spec}), from: f, to: t}))
      }
    }
    const nl = R.int(3)
    for (let i = 0; i < nl; i++) {
      const spec: any = {}
      const c = R.pick(["big", "ln", null])
      if (c) spec.class = c
      if (R.chance(0.4)) spec.attributes = R.pick(LINE_ATTRS)
      ranges.push(op("deco.range", {of: op("deco.line", {spec}), from: lineStart()}))
    }
    return ranges
  }
  const drawB = () => {
    const ranges: any[] = []
    const n = 1 + R.int(2)
    for (let i = 0; i < n; i++) {
      if (R.chance(0.6) || !nonEmpty()) ranges.push(op("deco.range", {of: op("deco.widget", {widget: widget(R.pick(["inline", "other", "hidden"])), side: R.pick([-1, 1])}), from: near()}))
      else {
        const [f, t] = sorted(pair())
        ranges.push(op("deco.range", {of: op("deco.replace", {widget: widget(R.pick(["inline", "other"])), ...(R.chance(0.3) ? {inclusive: true} : {})}), from: f, to: t}))
      }
    }
    if (R.chance(0.25) && nonEmpty()) { const [f, t] = sorted(pair()); ranges.push(op("deco.range", {of: op("deco.replace"), from: f, to: t})) }
    if (R.chance(0.25)) {
      const before = R.chance(0.5)
      ranges.push(op("deco.range", {of: op("deco.widget", {widget: widget("block"), block: true, side: before ? -1 : 1}), from: before ? lineStart() : lineEnd()}))
    }
    if (R.chance(0.12) && lineEnd() > lineStart()) ranges.push(op("deco.range", {of: op("deco.replace", {widget: widget("block"), block: true}), from: lineStart(), to: lineEnd()}))
    return ranges
  }
  const fields: string[] = []
  if (R.chance(0.55)) { pre.push(st("fA", op("decoField.make", {init: drawA()}))); ext("xfA", op("decoField.ext", {of: $("fA")})); fields.push("fA"); feats.push("fA") }
  if (R.chance(0.5)) { pre.push(st("fB", op("decoField.make", {init: drawB()}))); ext("xfB", op("decoField.ext", {of: $("fB")})); fields.push("fB"); feats.push("fB") }
  const drawWrappers = () => {
    const n = 1 + R.int(2), rs: any[] = []
    for (let i = 0; i < n; i++) {
      const spec: any = {tagName: R.pick(["section", "aside"]), attributes: {class: R.pick(["wa", "wb"])}}
      const rank = R.pick([10, 60, null]); if (rank != null) spec.rank = rank
      const [f, t] = sorted([near(), near()])
      rs.push(op("wrapper.range", {of: op("wrapper.create", {spec}), from: f, to: t}))
    }
    return op("wrapper.set", {of: rs, sort: true})
  }
  const wrappers = R.chance(0.25)
  if (wrappers) { pre.push(st("fW", op("wrapperField.make", {init: drawWrappers()}))); ext("xfW", op("wrapperField.ext", {of: $("fW")})); feats.push("wrappers") }

  const selection = () => {
    const n = 1 + R.int(3), rs: any[] = []
    for (let i = 0; i < n; i++) { if (R.chance(0.5)) { const x = near(); rs.push([x, x]) } else rs.push(R.chance(0.5) ? pair() : sorted(pair()).reverse()) }
    return op("selection.create", {ranges: rs, main: R.int(n)})
  }
  const focused = R.chance(0.6)
  if (focused) feats.push("focused")
  const reads = () => ({
    doc: op("view.docText", {view: V}), sel: op("view.selectionRanges", {view: V}),
    tiles: cap(op("view.tiles", {view: V})), html: cap(op("view.html", {view: V})),
    editor: op("view.attrs", {view: V, which: "editor"}), content: op("view.attrs", {view: V, which: "content"}),
    theme: op("view.themeClasses", {view: V}), viewport: cap(op("view.viewport", {view: V})), focus: op("view.hasFocus", {view: V}),
    coords: cap(op("view.coordsAtPos", {view: V, pos: near(), side: R.pick([-1, 1])})),
    log: op("log.take", {of: LOG}),
    ...Object.fromEntries(fields.map(f => [f, op("decoField.read", {view: V, of: $(f)})])),
    ...(wrappers ? {fW: op("wrapperField.read", {view: V, of: $("fW")})} : {}),
  })
  const steps: any[] = [
    ...pre, st("doc0", op("let", {value: docText})),
    st("v", op("view.mount", {doc: $("doc0"), extensions: extNames.map($)})), adv(100),
    op("view.dispatch", {view: V, spec: rec({selection: selection()})}),
    ...(focused ? [op("view.focus", {view: V})] : []), adv(20),
    st("init", rec(reads())),
  ]
  const outActions: any[] = []
  const acts: any[] = []
  const nActs = 2 + R.int(5)
  const kinds = ["insert", "insert", "replace", "delete", "select", "measure", "scroll", "resize", "setState", "update", "destroy", "focus", "blur"]
  if (fields.length) kinds.push("decoSet", "decoSet", "changeAndDeco")
  if (wrappers) kinds.push("wrapperSet")
  if (comp) kinds.push("reconfigure", "reconfigure")
  const change = (kind: string) => {
    let from: number, to: number, insert: string
    if (kind == "insert") { from = to = near(); insert = R.pick(TEXTS) }
    else { [from, to] = nonEmpty() ? sorted(pair()) : [0, 0]; insert = kind == "delete" ? "" : R.pick(TEXTS) }
    const len = doc.apply(from, to, insert)
    mapFocal(from, to, len)
    return {from, to, insert}
  }
  for (let i = 0; i < nActs; i++) {
    const kind = R.pick(kinds)
    const r = (x: string) => x + i
    const inner: any[] = []
    const meta: any = {kind, i}
    if (kind == "insert" || kind == "replace" || kind == "delete") {
      inner.push(op("view.dispatch", {view: V, spec: {changes: change(kind)}}))
    } else if (kind == "select") {
      const o: any = {selection: selection()}
      if (R.chance(0.3)) o.scrollIntoView = true
      inner.push(op("view.dispatch", {view: V, spec: rec(o)}))
    } else if (kind == "decoSet" || kind == "changeAndDeco") {
      const f = R.pick(fields)
      const o: any = {}
      if (kind == "changeAndDeco") o.changes = change(R.pick(["insert", "replace", "delete"]))
      o.effects = op("decoField.set", {of: $(f), ranges: f == "fA" ? drawA() : drawB()})
      inner.push(op("view.dispatch", {view: V, spec: rec(o)}))
      meta.field = f
    } else if (kind == "wrapperSet") {
      inner.push(op("view.dispatch", {view: V, spec: rec({effects: op("wrapperField.set", {of: $("fW"), set: drawWrappers()})})}))
    } else if (kind == "reconfigure") {
      inner.push(op("view.dispatch", {view: V, spec: rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: R.pick(compValues)()})})}))
    } else if (kind == "measure") {
      inner.push(adv(20))
    } else if (kind == "scroll") {
      inner.push(op("view.setScroll", {view: V, top: R.pick([0, 300, 3000])}), adv(20))
    } else if (kind == "resize") {
      inner.push(op("editor.style", {prop: "width", value: R.pick(["150px", "60px", "400px"])}), op("view.requestMeasure", {view: V}), adv(20))
    } else if (kind == "setState") {
      inner.push(op("view.setState", {view: V, state: op("state.create", {doc: $("doc0"), extensions: extNames.map($)})}))
      doc.lines = first.slice()
      focal = Math.min(focal, doc.length)
      const b = doc.bounds(); if (!b.includes(focal)) focal = b.filter(x => x <= focal).pop() ?? 0
    } else if (kind == "update") {
      inner.push(op("view.update", {view: V}))
    } else if (kind == "destroy") {
      inner.push(op("view.destroy", {view: V}))
    } else if (kind == "focus") {
      inner.push(op("view.focus", {view: V}))
    } else {
      inner.push(op("view.blur", {view: V}))
    }
    inner.push(st(r("r"), rec({kind: label(kind), ...reads()})))
    steps.push(st(r("a"), op("try", {steps: inner, mode: "okValueOrError", result: r("r")})))
    outActions.push($(r("a")))
    acts.push(meta)
  }
  const input: any = {steps, out: {init: $("init"), actions: outActions},
    case: "combo", variant, seed: SEED + index, note: feats.join(" ")}
  return {input, meta: {attrsFn, acts}}
}

// --- the known pair, read from a program's input (meta) and output
const UPDATES = new Set(["insert", "replace", "delete", "select", "decoSet", "wrapperSet", "reconfigure", "changeAndDeco", "update", "setState"])
function properties(meta: any, output: any) {
  const res = {P1: false, P2: false}
  const acts: any[] = output?.ok?.actions
  if (!acts) return res
  const ok = (k: number) => !!acts[k] && "ok" in acts[k]
  meta.acts.forEach((m: any, k: number) => {
    if (m.kind != "destroy" || !ok(k)) return
    for (let j = k + 1; j < meta.acts.length; j++) if (UPDATES.has(meta.acts[j].kind) && ok(j)) { res.P1 = true; if (meta.attrsFn) res.P2 = true }
  })
  return res
}

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "render"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, !!process.env.COMBO_OUT)
  const props: Promise<[string, any]>[] = []
  for (let i = 0; i < COUNT; i++) {
    const {input, meta} = program(i)
    input.engine = engine
    const id = "F" + String(FIRST_ID + i).padStart(4, "0")
    const out = b.run(input, 60000)
    write(null as any, [], input, out, id)
    props.push(out.then(o => [id, properties(meta, o)] as [string, any], () => [id, {}] as [string, any]))
  }
  const all = await Promise.all(props)
  await b.close()
  for (const p of ["P1", "P2"]) {
    const ids = all.filter(([, r]) => r[p]).map(([id]) => id)
    console.log(`gen-combo: ${p} ${ids.length}: ${ids.join(" ")}`)
  }
  if (all.length != COUNT) throw new Error(`gen-combo: ${all.length} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
