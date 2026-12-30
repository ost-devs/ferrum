// Generator of chunk `decoration` (ferrum-view), its combination generator (docs/parity/ferrum-view/cards/
// spec-auditor.md "decoration combination generator"; docs/parity/ferrum-view/plan.md "S4, combinations rollout"; M131
// of docs/decisions/method.md): programs that each draw several of the features the units of
// mirrors/cm6/view/src/active-line.ts, decoration.ts, highlight-space.ts, matchdecorator.ts, placeholder.ts and
// special-chars.ts read, at once, on a short document where the drawn features meet at one position (the focal
// position), then a sequence of 2 to 6 actions, each followed by a read of their results. Each fixture has item_id
// null and behaviors []: no behavior row reads it. It appends to docs/parity/ferrum-view/fixtures/decoration.jsonl
// after gen-fix-s2.ts's F0408 (fixtureWriter(path, false), ids from F0409); oracle/cm6/order.json runs it last in
// `decoration`'s list. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/decoration/gen-combo.ts
// With COMBO_OUT=<file> it writes a new file there instead (the same ids), for a run with ORACLE_SEED_SALT set that
// must leave fixtures/decoration.jsonl alone. At its end it prints the ids of the programs that have the chunk's
// known pair (P1), read from each program's input and output, the number of actions recorded as an error and the
// number of programs an uncaught error ended:
//   P1 (view.Decoration^replace.B3): the decorations field's set, as built (its set.list in the record `init`), holds
//      a replace decoration (startSide 499999999, -2 or -300000001: mirrors/cm6/view/src/decoration.ts:254
//      (Decoration.replace) with Side, decoration.ts:171) that is the only range of its layer, so alone in its
//      RangeSet chunk (the layering computed on that list, in its order, by the rule of
//      mirrors/cm6/state/src/rangeset.ts:524-528 (RangeSetBuilder.addInner): a range whose `from - lastTo ||
//      startSide - last.endSide` is negative goes to the next layer); and the program's first action that changes the
//      document, not thrown, has as its first change touching that range (from <= range.to and to >= range.from) one
//      with from < range.from and to > range.to (touchesRange "cover", mirrors/cm6/state/src/change.ts:150), so that
//      RangeSet.map drops the chunk without mapping it (rangeset.ts:314-328). The program has not changed the set
//      before its first change, so the layering is the one Decoration.set (sort true) built.
//
// Each fixture is a program of interp.ts (its header documents every op), run in the linux page of
// tools/cm6/browser.ts, each program in a fresh document and realm, so the module state of special-chars.ts (_plugin,
// _supportsTabSize) and of the decoration plugins starts as a page load leaves it. No op of this chunk fires an event,
// and no unit of the scope reads a platform flag (browser.*): every program runs on linux. Typing (input.text) needs a
// focused view and the chunk has no op that focuses one: the document changes only by dispatches. Each action runs
// inside a `try` (mode okValueOrError), so that a step that throws records its error and the program goes on; a
// page.resize is a step of the program (a between op, tools/cm6/program.ts "Ops between steps") followed by its `try`
// of reads.
//
// Decorations that follow the document (Q188 of docs/parity/ferrum-view/questions.md): the drawn decorations are held
// in a StateField mapped through each transaction's changes and provided to EditorView.decorations
// (ext.decorationsField). Beside it the program keeps the same set mapped by set.map through each dispatched change
// (ChangeSet.of(changes, the document's length before it): what the field's update, s.map(tr.changes), receives for a
// dispatch of those changes), as `shadow`, and reads its set.list after each action: the interpreter has no op that
// reads a field's value, and the view's DOM shows what the field gave it.
//
// Seed: 20261231 (rng of @harness/lib, reseeded by ORACLE_SEED_SALT): each program draws from rng(SEED + its index).
// Count: COUNT (200) programs, F0409 to F0608, checked at the end.
// Draws per program (each independent unless said):
//   the document: 1 to 4 lines of 0 to 5 characters of one text class (variant, kept in `note`): "ascii" (letters, a
//     space), "bmp" (é, 中, ß), "astral" (U+1D400, U+1F600 among letters), "rtl" (Hebrew letters and a space),
//     "combining" (e and U+0301), "special" (U+0000, U+0007, U+001B, U+200B, U+2028, U+00AD, U+FEFF, U+0085, a tab,
//     a letter: the characters highlightSpecialChars matches, special-chars.ts:31), "mixed" (all of them); a line is
//     empty with chance 0.3, else ends with a space or a tab with chance 0.3 (trailing whitespace); the whole
//     document is empty with chance 0.1;
//   the separator: "\n" (0.45); "\r\n" with EditorState.lineSeparator "\r\n" (0.25); "\r\n" written into the document
//     with no lineSeparator (0.15: cm6 splits it); a lone "\r" (0.15);
//   a tall document (0.12): 150 lines "line <i>" after the drawn ones, with the theme of gen.ts's tall cases (height
//     400px, the scroller overflowing), so that the viewport's edge falls in the document;
//   the focal position: a character boundary (code point) of the drawn lines; every drawn position is a boundary
//     within three boundaries of it (a separator's two units never split);
//   extensions, each with its chance: highlightSpecialChars (0.5), its config none (0.4), {addSpecialChars: /\t/}
//     (0.3), {render} with fn.render (0.15) or fn.render returning null (0.05), {specialChars: /[\u0000-\u001f]/gu}
//     (0.1), held in a compartment (0.5, condition: only when drawn); EditorState.tabSize 4 or 8 (0.3);
//     EditorState.phrases {"Control character": "Steuerzeichen"} (0.1); highlightWhitespace (0.3);
//     highlightTrailingWhitespace (0.3); highlightActiveLine (0.4); placeholder (0.25, 0.6 in an empty document),
//     its content a string, an element (em "hint") or a function (fn.content), one each; a MatchDecorator plugin
//     (0.3), its regexp one of a+, [\u05D0-\u05D2]+, \u{1F600} (flags gu), " +", é|中, e\u0301 (flags g), its mode
//     "deco" (0.4), "fn" (0.3), "decorate" adding the match's range (0.2) or "fn" returning a replace decoration
//     (0.1), boundary /\s/ (0.4), maxLength 0 or 3 (0.15 each), its callbacks throwing (0.05);
//     EditorState.allowMultipleSelections (0.5); a theme (0.3), one of: .cm-activeLine at font-size 24px (a line class
//     with a larger font), .cm-line direction rtl, the editor scaled by 1.5 (scaleX, read by the tab widths), .cm-line
//     line-height normal;
//   the decorations (0.7): 1 to 4 ranges, each (weights 2, 3, 1, 1, 1, 1) a mark (class "k", inclusive,
//     inclusiveStart, inclusiveEnd or none), an inline replace (with a widget of class "rw" with chance 0.5; inclusive,
//     inclusiveStart, inclusiveEnd or none), a point widget (class "wv", side -1 or 1), a line decoration (class "ld")
//     at the focal line's start, a block widget at the focal line's start (side -1) or end (side 1), or a block replace
//     over the focal line (condition: the line not empty); marks and inline replaces over two different drawn positions
//     (condition: a document with two boundaries); Decoration.set with sort true;
//   the selection: 1 to 3 ranges (cursors with chance 0.5 each), its main index drawn, dispatched after the mount;
//   the actions: 2 to 6, the first a cover with chance 0.5 in a program with a drawn replace, each other one of
//     change (1 change, or 2 with a gap between them, with chance 0.25; each an insertion, a deletion or a
//     replacement of drawn text), cover (condition: no change before it in the program and a drawn inline or block
//     replace with a boundary before and after it: a deletion, or a replacement with chance 0.3, from a drawn
//     boundary before the replace to one after it; else a change), select (1 to 3 ranges, cursors
//     with chance 0.6), reconfigure (the special characters' compartment given another drawn config, or
//     StateEffect.appendConfig of highlightActiveLine, highlightWhitespace, highlightTrailingWhitespace or a string
//     placeholder), scroll (EditorView.scrollIntoView of a drawn position or the document's end, y "start", "center"
//     or none), measure (the clock moved 200 ms), resize (page.resize to 300 to 800 by 150 to 600 pixels).
//     Positions drawn for an action are boundaries of the document as the earlier actions left it, which the
//     generator follows by applying each change to its copy (line breaks normalized to "\n", one position each).
// Each action's record: its kind (a label), and after it (the clock moved 50 ms) the document (view.doc: its breaks
// "\n", so its length is the document's), the selection, the viewport, the visible ranges, the shadow set's
// set.list, the drawn decorations (view.query of .cm-activeLine and of the classes above), each cm6 plugin's
// decorations (set.list of plugin.decorations, through capture), coordsAtPos of the focal position (as the changes
// map it, at most the document's length; through capture), and the MatchDecorator's calls and updates since the last
// read.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: empty lines, the empty document (placeholder), empty insertions and replacements, a deletion that
//     empties a range;
//   single element / many: one to four decorations, one to three selection ranges, one or two changes, two to six
//     actions;
//   equal and duplicate elements: decorations drawn at the same positions, ranges drawn at the same position (merged by
//     cm6), the cached special-character decoration per code point;
//   adjacent, overlapping, nested: decorations, matches and selections drawn within three boundaries of one position,
//     so they touch, overlap or nest (overlapping ranges go to a further layer);
//   unsorted input: Decoration.set with sort true on drawn order, ranges with anchor after head, a main index other
//     than the first;
//   boundaries: the document's start and end, line starts and ends, deletions strictly covering a replace, the
//     viewport's edge in the tall document;
//   consumer and extreme values: the facets' values the chunk's fixtures use (addSpecialChars /\t/, render, tabSize 4
//     and 8, phrases, a scaled editor, line-height normal, boundary /\s/, maxLength 0 and 3, a throwing callback);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the variants above, the separators, and U+2028, "\r\n" and
//     "\r" inside inserted text;
//   100 times the typical size: not applicable (the generator crosses features on short documents where they meet;
//     the tall document reaches the viewport's edge).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng} from "@harness/lib"

const FIXTURES = process.env.COMBO_OUT || "docs/parity/ferrum-view/fixtures/decoration.jsonl"
const SEED = 20261231
const FIRST_ID = 409
const COUNT = 200

// --- program builders (as in gen.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const rec = (o: any) => op("record", {of: o})
const label = (text: string) => op("label", {text})
const re = (source: string, flags: string) => op("regexp", {source, flags})
const cap = (e: any) => op("capture", {do: e})
const adv = (ms: number) => op("clock.advance", {ms})
const dispatch = (spec: any) => op("view.dispatch", {view: V, spec: rec(spec)})

const CLASSES: Record<string, string[]> = {
  ascii: ["a", "b", "c", " "],
  bmp: ["é", "中", "ß", "a"],
  astral: ["\u{1D400}", "\u{1F600}", "a", "b"],
  rtl: ["\u05D0", "\u05D1", "\u05D2", " "],
  combining: ["e", "\u0301", "a", " "],
  special: ["\u0000", "\u0007", "\u001b", "\u200b", "\u2028", "\u00ad", "\ufeff", "\u0085", "\t", "a"],
}
CLASSES.mixed = [...new Set(Object.values(CLASSES).flat())]
const VARIANTS = Object.keys(CLASSES)
const TEXTS = ["x", "", " ", "\t", "\n", "p\r\nq", "a\rb", "\u2028", "\u{1F600}", "é", "\u0000", "  \n", "\u05D0"]
const MATCHERS: [string, string][] = [["a+", "g"], ["[\u05D0-\u05D2]+", "g"], ["\\u{1F600}", "gu"], [" +", "g"], ["é|中", "g"], ["e\u0301", "g"]]
const THEMES = [{".cm-activeLine": {fontSize: "24px"}}, {".cm-line": {direction: "rtl"}},
  {"&": {transform: "scale(1.5)", transformOrigin: "0 0"}}, {".cm-line": {lineHeight: "normal"}}]
const TALL_THEME = {"&": {height: "400px"}, ".cm-scroller": {overflow: "auto"}}
const DRAWN = ".cm-activeLine, .cm-specialChar, .cm-tab, .cm-highlightSpace, .cm-highlightTab, .cm-trailingSpace, .cm-placeholder, .m, .k, .rw, .wv, .ld"
const REPLACE_START = new Set([499999999, -2, -300000001])

const norm = (s: string) => s.replace(/\r\n?|\n/g, "\n")
/** The code-point boundaries of the generator's copy of the document (breaks "\n", one position each). */
function boundsOf(model: string) { const r = [0]; let i = 0; for (const c of model) { i += c.length; r.push(i) } return r }

function program(index: number) {
  const R = rng(SEED + index)
  const variant = R.pick(VARIANTS), alphabet = CLASSES[variant]
  const empty = R.chance(0.1)
  const nLines = empty ? 1 : 1 + R.int(4)
  const lines: string[] = []
  for (let i = 0; i < nLines; i++) {
    let s = ""
    if (!empty && !R.chance(0.3)) {
      const n = 1 + R.int(5); for (let j = 0; j < n; j++) s += R.pick(alphabet)
      if (R.chance(0.3)) s += R.pick([" ", "\t"])
    }
    lines.push(s)
  }
  const sepDraw = R.next()
  const sepKind = sepDraw < 0.45 ? "lf" : sepDraw < 0.7 ? "crlf-facet" : sepDraw < 0.85 ? "crlf-text" : "cr"
  const written = sepKind == "lf" ? "\n" : sepKind == "cr" ? "\r" : "\r\n"
  const tall = !empty && R.chance(0.12)
  const filler = tall ? Array.from({length: 150}, (_, i) => "line " + i) : []
  const doc = [...lines, ...filler].join(written)
  let model = [...lines, ...filler].join("\n")
  // the boundaries of the drawn lines, each with its line
  const bounds: number[] = [], lineOf: number[] = []
  let at = 0
  lines.forEach((l, i) => {
    let o = 0
    for (const ch of l) { bounds.push(at + o); lineOf.push(i); o += ch.length }
    bounds.push(at + l.length); lineOf.push(i)
    at += l.length + 1
  })
  const fi = R.int(bounds.length)
  let focal = bounds[fi]
  const focalLine = lineOf[fi]
  const lineStart = bounds[lineOf.indexOf(focalLine)], lineEnd = lineStart + lines[focalLine].length
  // positions near the focal position in the document as the earlier changes left it
  const nearIn = (m: string) => {
    const bs = boundsOf(m)
    let k = bs.findIndex(x => x >= focal); if (k < 0) k = bs.length - 1
    return bs[Math.min(bs.length - 1, Math.max(0, k - 3 + R.int(7)))]
  }
  const near0 = () => nearIn(model)
  const nonEmpty = bounds.length > 1
  // two drawn positions, different whenever the document has two boundaries (a mark may not be empty)
  const pair = (): [number, number] => {
    const bs = boundsOf(model)
    let a = near0(), b = near0()
    if (a == b) { const k = bs.indexOf(a); b = bs[k + 1 < bs.length ? k + 1 : Math.max(0, k - 1)] }
    return a <= b ? [a, b] : [b, a]
  }

  const feats: string[] = [sepKind, variant]
  const steps: any[] = [st("log", op("list", {of: []}))]
  const ext: any[] = [op("ext.exceptionSink", {log: $("log")})]
  const plugins: Record<string, string> = {}
  if (sepKind == "crlf-facet") ext.push(op("ext.lineSeparator", {sep: "\r\n"}))
  if (tall) { ext.push(op("ext.theme", {spec: TALL_THEME})); feats.push("tall") }

  const scConfig = () => {
    const d = R.next()
    if (d < 0.4) return null
    if (d < 0.7) return rec({addSpecialChars: re("\\t", "")})
    if (d < 0.85) return rec({render: op("fn.render", {tag: "b"})})
    if (d < 0.9) return rec({render: op("fn.render", {returnNull: true})})
    return rec({specialChars: re("[\\u0000-\\u001f]", "gu")})
  }
  let compartment = false
  if (R.chance(0.5)) {
    const conf = scConfig()
    steps.push(st("sc", conf ? op("ext.specialChars", {config: conf}) : op("ext.specialChars")), st("scP", op("ext.plugin", {of: $("sc")})))
    plugins.sc = "scP"
    if (R.chance(0.5)) {
      compartment = true
      steps.push(st("cmp", op("compartment.make")))
      ext.push(op("compartment.of", {comp: $("cmp"), ext: $("sc")}))
      feats.push("specialChars(compartment)")
    } else { ext.push($("sc")); feats.push("specialChars") }
  }
  if (R.chance(0.3)) { ext.push(op("ext.tabSize", {size: R.pick([4, 8])})); feats.push("tabSize") }
  if (R.chance(0.1)) { ext.push(op("ext.phrases", {phrases: {"Control character": "Steuerzeichen"}})); feats.push("phrases") }
  const simple = (name: string, o: string, chance: number) => {
    if (!R.chance(chance)) return
    steps.push(st(name, op(o)), st(name + "P", op("ext.plugin", {of: $(name)})))
    ext.push($(name)); plugins[name] = name + "P"; feats.push(o)
  }
  simple("ws", "ext.whitespace", 0.3)
  simple("tw", "ext.trailingWhitespace", 0.3)
  simple("al", "ext.activeLine", 0.4)
  if (R.chance(empty ? 0.6 : 0.25)) {
    const d = R.int(3)
    const content = d == 0 ? "Type here" : d == 1 ? op("dom.element", {tag: "em", text: "hint"}) : op("fn.content", {tag: "strong", text: "fn"})
    steps.push(st("ph", op("ext.placeholder", {content})), st("phP", op("ext.plugin", {of: $("ph")})))
    ext.push($("ph")); plugins.ph = "phP"; feats.push("placeholder")
  }
  let matcher = false
  if (R.chance(0.3)) {
    matcher = true
    const [source, flags] = R.pick(MATCHERS)
    const d = R.next()
    const mode = d < 0.4 ? "deco" : d < 0.7 ? "fn" : d < 0.9 ? "decorate" : "fnReplace"
    steps.push(st("mre", re(source, flags)),
      st("mdeco", mode == "fnReplace" ? op("decoration.replace", {spec: rec({})}) : op("decoration.mark", {spec: {class: "m"}})))
    const conf: any = {regexp: $("mre"), mode: mode == "fnReplace" ? "fn" : mode, deco: $("mdeco")}
    if (mode == "decorate") conf.adds = [["from", 0, "to", 0]]
    if (R.chance(0.4)) { steps.push(st("mbd", re("\\s", ""))); conf.boundary = $("mbd") }
    const ml = R.next(); if (ml < 0.15) conf.maxLength = 0; else if (ml < 0.3) conf.maxLength = 3
    if (R.chance(0.05)) conf.throws = true
    steps.push(st("m", op("matcher.make", conf)), st("mP", op("matcher.plugin", {matcher: $("m")})))
    ext.push($("mP")); plugins.md = "mP"; feats.push("matcher:" + mode)
  }
  if (R.chance(0.5)) { ext.push(op("ext.multipleSelections")); feats.push("multipleSelections") }
  if (R.chance(0.3)) { ext.push(op("ext.theme", {spec: R.pick(THEMES)})); feats.push("theme") }

  // the decorations, in a field mapped through each change
  let field = false
  const replaces: [number, number][] = []
  if (R.chance(0.7)) {
    const ranges: any[] = []
    const n = 1 + R.int(4)
    const incl = () => R.pick([{inclusive: true}, {inclusiveStart: true}, {inclusiveEnd: true}, {}])
    for (let i = 0; i < n; i++) {
      // kinds by weight: mark 2, inline replace 3, point widget 1, line 1, block widget 1, block replace 1
      const d = [0, 0, 1, 1, 1, 2, 3, 4, 5][R.int(9)]
      if ((d == 0 || d == 1) && nonEmpty) {
        const [f, t] = pair()
        if (d == 0) ranges.push(op("deco.range", {deco: op("decoration.mark", {spec: {class: "k", ...incl()}}), from: f, to: t}))
        else {
          const spec: any = {...incl()}
          const deco = R.chance(0.5) ? op("decoration.replace", {spec: rec({...spec, widget: op("widget.make", {cls: "V", className: "rw"})})})
            : op("decoration.replace", {spec})
          ranges.push(op("deco.range", {deco, from: f, to: t})); replaces.push([f, t])
        }
      } else if (d == 2) {
        ranges.push(op("deco.range", {deco: op("decoration.widget", {spec: rec({widget: op("widget.make", {cls: "V", className: "wv"}), side: R.pick([-1, 1])})}), from: near0()}))
      } else if (d == 3) {
        ranges.push(op("deco.range", {deco: op("decoration.line", {spec: {class: "ld"}}), from: lineStart}))
      } else if (d == 4) {
        const before = R.chance(0.5)
        ranges.push(op("deco.range", {deco: op("decoration.widget", {spec: rec({widget: op("widget.make", {cls: "V", className: "wv"}), side: before ? -1 : 1, block: true})}),
          from: before ? lineStart : lineEnd}))
      } else if (d == 5 && lineEnd > lineStart) {
        ranges.push(op("deco.range", {deco: op("decoration.replace", {spec: {block: true}}), from: lineStart, to: lineEnd})); replaces.push([lineStart, lineEnd])
      }
    }
    if (ranges.length) {
      field = true
      steps.push(st("fset", op("decoration.set", {of: ranges, sort: true})), st("shadow", op("let", {value: $("fset")})))
      ext.push(op("ext.decorationsField", {set: $("fset")}))
      feats.push("decorations:" + ranges.length)
    }
  }

  steps.push(st("v", op("view.mount", {doc, extensions: ext})), adv(100))
  const selection = (cursorChance: number) => {
    const n = 1 + R.int(3), rs: number[][] = []
    for (let i = 0; i < n; i++) {
      if (R.chance(cursorChance)) { const x = near0(); rs.push([x, x]) }
      else { const [a, b] = nonEmpty ? pair() : [0, 0]; rs.push(R.chance(0.5) ? [a, b] : [b, a]) }
    }
    return op("selection.create", {ranges: rs, main: R.int(n)})
  }
  steps.push(dispatch({selection: selection(0.5)}), adv(50))

  const reads = (k: string) => {
    const r: any = {
      doc: op("view.doc", {view: V}), sel: op("view.selection", {view: V}),
      viewport: op("view.viewport", {view: V}), visible: op("view.visibleRanges", {view: V}),
      drawn: op("view.query", {view: V, selector: DRAWN}),
      coords: cap(op("view.coordsAtPos", {view: V, pos: Math.min(focal, model.length)})),
    }
    if (field) r.shadow = op("set.list", {of: $("shadow")})
    const ps: any = {}
    for (const [name, v] of Object.entries(plugins)) ps[name] = cap(op("set.list", {of: op("plugin.decorations", {view: V, plugin: $(v)})}))
    if (Object.keys(ps).length) r.plugins = rec(ps)
    if (matcher) { r.calls = op("matcher.calls", {matcher: $("m")}); r.updates = op("matcher.updates", {matcher: $("m")}) }
    return r
  }
  steps.push(st("init", rec(reads("init"))))

  const outActions: any[] = []
  const acts: any[] = []
  let changed = false
  const nActs = 2 + R.int(5)
  for (let i = 0; i < nActs; i++) {
    let kind = i == 0 && replaces.length && R.chance(0.5) ? "cover"
      : R.pick(["change", "change", "change", "cover", "cover", "select", "select", "reconfigure", "scroll", "measure", "resize"])
    const r = (x: string) => x + i
    const inner: any[] = []
    const meta: any = {kind, i}
    let changes: any[] | null = null
    if (kind == "cover") {
      const bs = boundsOf(model)
      const cands = replaces.filter(([f, t]) => bs.some(x => x < f) && bs.some(x => x > t))
      if (changed || !cands.length) kind = meta.kind = "change"
      else {
        const [f, t] = R.pick(cands)
        const before = bs.filter(x => x < f && x >= f - 6).slice(-3), after = bs.filter(x => x > t).slice(0, 3)
        const from = before.length ? R.pick(before) : bs.filter(x => x < f).pop()!, to = R.pick(after)
        changes = [{from, to, insert: R.chance(0.3) ? R.pick(TEXTS.filter(x => x)) : ""}]
      }
    }
    if (kind == "change") {
      const one = () => {
        let a = nearIn(model), b = nearIn(model); if (a > b) [a, b] = [b, a]
        const d = R.next()
        return d < 0.4 ? {from: a, to: a, insert: R.pick(TEXTS)} : d < 0.7 ? {from: a, to: b, insert: ""} : {from: a, to: b, insert: R.pick(TEXTS)}
      }
      const c1 = one()
      changes = [c1]
      if (R.chance(0.25)) {
        const c2 = one()
        if (c2.from > c1.to) changes.push(c2)
        else if (c1.from > c2.to) changes.unshift(c2)
      }
    }
    if (changes) {
      inner.push(dispatch({changes}))
      if (field) inner.push(st("shadow", op("set.map", {of: $("shadow"), changes, length: model.length})))
      meta.changes = changes
      meta.changedBefore = changed
      // the generator's copy, changes applied from the last (their positions are in the document before them)
      for (const c of [...changes].sort((x, y) => y.from - x.from)) {
        const ins = norm(c.insert)
        model = model.slice(0, c.from) + ins + model.slice(c.to)
      }
      // the focal position mapped through the changes (an insertion at it goes after it; inside a deletion it goes
      // to the deletion's start)
      let delta = 0, mapped = -1
      for (const c of changes) {
        if (c.to < focal || (c.to == focal && c.from < c.to)) delta += norm(c.insert).length - (c.to - c.from)
        else if (c.from < focal) { mapped = c.from + delta; break }
      }
      focal = mapped >= 0 ? mapped : focal + delta
      changed = true
      meta.length = model.length
    } else if (kind == "select") {
      inner.push(dispatch({selection: selection(0.6)}))
    } else if (kind == "reconfigure") {
      if (compartment && R.chance(0.7)) {
        const conf = scConfig()
        inner.push(dispatch({effects: op("effect.reconfigure", {comp: $("cmp"), ext: conf ? op("ext.specialChars", {config: conf}) : op("ext.specialChars")})}))
      } else {
        const e = R.pick(["ext.activeLine", "ext.whitespace", "ext.trailingWhitespace", "ext.placeholder"])
        inner.push(dispatch({effects: op("effect.appendConfig", {ext: e == "ext.placeholder" ? op(e, {content: "Hint"}) : op(e)})}))
      }
    } else if (kind == "scroll") {
      const d = R.next()
      const pos = R.chance(0.4) ? model.length : nearIn(model)
      inner.push(dispatch({effects: d < 0.4 ? op("effect.scrollIntoView", {pos, y: "start"}) : d < 0.7 ? op("effect.scrollIntoView", {pos, y: "center"}) : op("effect.scrollIntoView", {pos})}))
    } else if (kind == "measure") {
      inner.push(adv(200))
    } else {
      steps.push(op("page.resize", {width: 300 + 50 * R.int(11), height: 150 + 50 * R.int(10)}))
    }
    inner.push(adv(50), st(r("r"), rec({kind: label(kind), ...reads(r("r"))})))
    steps.push(st(r("a"), op("try", {steps: inner, mode: "okValueOrError", result: r("r")})))
    outActions.push($(r("a")))
    acts.push(meta)
  }
  const input: any = {steps, out: {init: $("init"), actions: outActions, log: $("log")},
    case: "combo", seed: SEED + index, note: feats.join(" ")}
  return {input, meta: {acts, field}}
}

// --- the known pair, read from a program's input (meta) and output
function layersOf(list: number[][]) {
  const layers: {lastTo: number, lastEnd: number, items: number[][]}[] = []
  for (const r of list) {
    let placed = false
    for (const L of layers) {
      const diff = (r[0] - L.lastTo) || (r[2] - L.lastEnd)
      if (diff < 0) continue
      L.items.push(r); L.lastTo = r[1]; L.lastEnd = r[3]; placed = true; break
    }
    if (!placed) layers.push({lastTo: r[1], lastEnd: r[3], items: [r]})
  }
  return layers
}
function knownPair(meta: any, output: any): boolean {
  const ok = output?.ok
  if (!ok || !meta.field) return false
  const lone = layersOf(ok.init.shadow).filter(L => L.items.length == 1 && REPLACE_START.has(L.items[0][2])).map(L => L.items[0])
  const k = meta.acts.findIndex((m: any) => m.changes)
  if (k < 0 || !lone.length || !ok.actions[k]?.ok) return false
  return lone.some(([rf, rt]) => {
    const c = meta.acts[k].changes.find((c: any) => c.from <= rt && c.to >= rf)
    return !!c && c.from < rf && c.to > rt
  })
}

async function main() {
  const t0 = Date.now()
  const b = await openBrowser({crate: "ferrum-view", chunk: "decoration"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, !!process.env.COMBO_OUT)
  const results: Promise<[string, any, any]>[] = []
  for (let i = 0; i < COUNT; i++) {
    const {input, meta} = program(i)
    input.engine = engine
    const id = "F" + String(FIRST_ID + i).padStart(4, "0")
    const out = b.run(input, 60000)
    write(null as any, [], input, out, id)
    results.push(out.then(o => [id, meta, o] as [string, any, any], () => [id, meta, null] as [string, any, any]))
  }
  const all = await Promise.all(results)
  await b.close()
  const p1: string[] = []
  let actionErrors = 0, ended = 0
  for (const [id, meta, o] of all) {
    if (knownPair(meta, o)) p1.push(id)
    if (!o?.ok) { ended++; continue }
    let diverged = false
    for (const [k, a] of (o.ok.actions as any[]).entries()) {
      const m = meta.acts[k]
      if (a?.error) { actionErrors++; if (m.changes) diverged = true; continue }
      // the generator's copy of the document follows cm6's (until a change of the program threw): a change it
      // misplaced would draw positions cm6 rejects
      if (m.changes && !diverged && a.ok.doc.length != m.length) throw new Error(`gen-combo: ${id} action ${k}: length ${a.ok.doc.length}, the copy ${m.length}`)
    }
  }
  console.log(`gen-combo: P1 ${p1.length}: ${p1.join(" ")}`)
  console.log(`gen-combo: actions recorded as an error ${actionErrors}; programs an error ended ${ended}; ${((Date.now() - t0) / 1000).toFixed(1)} s`)
  if (all.length != COUNT) throw new Error(`gen-combo: ${all.length} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
