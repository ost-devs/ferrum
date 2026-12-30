// Generator of chunk `input` (ferrum-view), the combinations pilot (docs/parity/ferrum-view/cards/spec-auditor.md
// "input, combinations pilot"; docs/parity/ferrum-view/plan.md "S4, combinations" (ii); M131 of
// docs/decisions/method.md): programs that each draw several of the features the units of mirrors/cm6/view/src/input.ts
// lines 336 to 870 read (MouseSelection, addsSelectionRange, dragMovesSelection, isInPrimarySelection,
// eventBelongsToEditor, textFilter, doPaste, handlers.mousedown, rangeForClick, basicMouseSelection,
// removeRangeAround, handlers.dragstart, handlers.dragend, dropText, handlers.drop, handlers.paste, copiedRange,
// handlers.copy and handlers.cut) at once, on a short document where the drawn features meet at one position (the
// focal position), then a sequence of that part's actions and reads of their results. Each fixture has item_id null
// and behaviors []: no behavior row reads it. It appends to docs/parity/ferrum-view/fixtures/input.jsonl after
// gen-fix-s2.ts's F1230 (fixtureWriter(path, false), ids from F1231); oracle/cm6/order.json runs it last in `input`'s
// list. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-combo.ts
// With COMBO_OUT=<file> it writes a new file there instead (the same ids), for a run with ORACLE_SEED_SALT set that
// must leave fixtures/input.jsonl alone. At its end it prints, for the three properties of the second sample's
// uncrossed `input` cases, the ids of the programs that have each, read from each program's input and output:
//   P1 a clipboardInputFilter installed, the state not read-only (handlers.drop returns before the files under
//      readOnly, input.ts:758), and a drop whose every file is binary (its text holds two consecutive characters of
//      the class handlers.drop tests, input.ts:771), the drop's step not thrown;
//   P2 the line separator "\r\n" (EditorState.lineSeparator), a copy handled with every range of the selection empty
//      and every cursor on one line (a line-wise copy of one line), then a paste of that copy's DataTransfer with no
//      copy or cut handled between them;
//   P3 a copy handled with every range empty and every cursor on one empty line, then a paste whose data's
//      text/plain and text/uri-list are both empty, with no copy or cut handled between them.
//
// Each fixture is a program of interp.ts (its header documents every op), run in the linux or mac page of
// tools/cm6/browser.ts, each program in a fresh document and realm, so cm6's module variable lastLinewiseCopy
// (input.ts:837) starts null in each. Mouse events are untrusted MouseEvents (event.fire: mousedown on the element
// under the point, mousemove and mouseup on the document) at points cm6 computes in the program (view.mousePoint), as
// gen-2.ts sends them where a trusted press would start the browser's native drag; drag, drop and clipboard events
// are untrusted DragEvents and ClipboardEvents carrying a constructed DataTransfer (clip.data, clip.files). Each action
// runs inside a `try` (mode okValueOrError), so that a step that throws (view.mousePoint at a position with no
// coordinates, a style's selection past the document) records its error and the program goes on; a file drop's reads
// finish at the idle points (input.mouse at 790, 590) after its `try`, and its result is read after them.
//
// Seed: 20261230 (rng of @harness/lib, reseeded by ORACLE_SEED_SALT): each program draws from rng(SEED + its index).
// Count: COUNT (200) programs, F1231 to F1430, checked at the end.
// Draws per program (each independent unless said):
//   platform: linux (0.6) or mac (0.4) (addsSelectionRange and dragMovesSelection read browser.mac, input.ts:493, 498);
//   the document: 1 to 4 lines of 0 to 4 characters of one text class (variant): "ascii" (letters and a space),
//     "bmp" (é, 中, ß), "astral" (U+1D400, U+1F600 among letters), "rtl" (Hebrew letters and a space), "combining"
//     (e and U+0301), "mixed" (the characters of all of them); a line is empty with chance 0.3;
//   the separator: "\n" (0.4); "\r\n" with EditorState.lineSeparator "\r\n" (0.3); "\r\n" written into the document
//     with no lineSeparator (0.15: cm6 splits it, the document's breaks are "\n"); a lone "\r" (0.15);
//   the focal position: a character boundary of the document; every drawn position is a boundary within three
//     boundaries of it (the separator's two units never split);
//   extensions, each with its chance: allowMultipleSelections (0.5); clipboardInputFilter (0.35) and
//     clipboardOutputFilter (0.35), each one transform of upper, bang, wrap, empty, double; readOnly (0.12); atomic
//     ranges, one range over the focal position (0.2); inline widgets (0.3), one or two, each a point widget or a
//     replaced range, ignoreEvent "all", "none", "notX" or "inherit", hidden (0.2), draggable (0.4); a replace
//     decoration without widget (0.12); a block widget at the focal line's start or end (0.12); the atomic ranges,
//     the inline widgets, the replace decoration and the block widget each come from their own ext.decoField (a
//     StateField mapped through each transaction's changes, Q188), its set read with field.read after the view's
//     creation and after each action; rectangularSelection
//     (0.15; its eventFilter shiftKey with chance 0.3); a mouseSelectionStyle (0.15) giving null or a style whose get
//     returns drawn selections; clickAddsSelectionRange (0.15) and dragMovesSelection (0.15) with rule altKey, ctrlKey,
//     true or false; languageData wordChars (0.1); lineWrapping (0.2); lineNumbers (0.1); the failing FileReader for
//     files named BAD* (0.15);
//   the selection: 1 to 3 ranges (cursors with chance 0.5 each), its main index drawn; focus (0.85);
//   the actions: 2 to 6, each one of click
//     (detail 1, 2 or 3, modifiers shift, ctrl, meta, alt drawn), drag (press, a move to another drawn position,
//     release), select (a dispatched selection of 1 to 3 ranges, cursors with chance
//     0.6), copy, cut, paste (the last copy's or drag's DataTransfer when there is one, with chance 0.5; else drawn text,
//     an empty DataTransfer, or text/uri-list), dragstart (on the content or on a draggable widget), drop of text (the
//     last dragstart's DataTransfer with chance 0.5, else drawn text; modifiers alt or ctrl drawn), drop of files (1 to
//     3 files, each binary, text, empty or named BAD), dragend.
// Each action's record: its kind (a label), the event's defaultPrevented, the selection (view.selectionFull) and the
// document after it, and for copy and cut the selection and document before it and the DataTransfer after it
// (clip.read), for paste the DataTransfer pasted, for dragstart inputState.draggedRange and the DataTransfer; with
// mapped decorations drawn, the ranges each field holds (field.read).
// Change of 2026-12-30 (docs/parity/ferrum-view/cards/spec-auditor.md "input combination generators"; Q188 decided in
// docs/decisions/ferrum-view.md "2026-12-30 · The combinations pilot review; Q188"): the decoration and atomic-range
// draws, which took static sets from ext.atomic, ext.widgets, ext.replace and ext.blockWidget, take them from
// ext.decoField, and a program with a block widget draws every action (it drew none that changes the document, since
// a static set left past the document's end makes cm6 throw, input-q34). F1231 to F1430 were written again.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: empty lines, an empty paste, an empty drop text, empty and binary files, an empty copy (an output
//     filter "empty"), an empty document (every line empty);
//   single element / many: one to three ranges, one to three files, one or two widgets, two to six actions;
//   equal and duplicate elements: ranges drawn at the same position (merged by cm6), the same DataTransfer pasted or
//     dropped twice, two cursors on one line;
//   adjacent, overlapping, nested: widgets, atomic ranges, replaced ranges and selections drawn within three
//     boundaries of one position, so they touch, overlap or nest;
//   unsorted input: ranges with anchor after head, a main index other than the first, drags backward;
//   boundaries: the document's start and end, line starts and ends, the focal line's first and last positions;
//   consumer and extreme values: the facets' values the chunk's fixtures use (ext.clipFilter transforms, ext.predicate
//     rules, ext.style), default and custom predicates on linux and mac;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the variants above; "\r\n" and lone "\r" separators; U+2028,
//     "\r\n" and "\r" inside pasted and dropped text;
//   100 times the typical size: not applicable (the pilot crosses features on short documents where they meet).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng} from "@harness/lib"

const FIXTURES = process.env.COMBO_OUT || "docs/parity/ferrum-view/fixtures/input.jsonl"
const SEED = 20261230
const FIRST_ID = 1231
const COUNT = 200

// --- program builders (as in gen-2.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const adv = (ms: number) => op("clock.advance", {ms})
const idle = () => op("input.mouse", {type: "mouseMoved", x: 790, y: 590, button: "none"})
const rec = (o: any) => op("record", {of: o})
const label = (text: string) => op("label", {text})
const selFull = () => op("view.selectionFull", {view: V})
const docOf = () => op("view.doc", {view: V})
const dt = (data: Record<string, string> = {}) => op("clip.data", {data})
const mpt = (pos: number, side: number) => op("view.mousePoint", {view: V, pos, side})
const mouse = (type: string, target: string, at: any, init: any) =>
  op("event.fire", {view: V, type, class: "MouseEvent", target, at, init: {bubbles: true, cancelable: true, button: 0, ...init}})
const clipEv = (type: string, data: any) => op("event.fire", {view: V, type, class: "ClipboardEvent", init: rec({bubbles: true, cancelable: true, clipboardData: data})})
const dragEv = (type: string, data: any, at?: any, more: any = {}, target?: any) => op("event.fire", {view: V, type, class: "DragEvent",
  init: rec({bubbles: true, cancelable: true, ...(data ? {dataTransfer: data} : {}), ...more}), ...(at ? {at} : {}), ...(target ? {target} : {})})

const CLASSES: Record<string, string[]> = {
  ascii: ["a", "b", "c", " "],
  bmp: ["é", "中", "ß", "a"],
  astral: ["\u{1D400}", "\u{1F600}", "a", "b"],
  rtl: ["\u05D0", "\u05D1", "\u05D2", " "],
  combining: ["e", "\u0301", "a", " "],
}
CLASSES.mixed = [...new Set(Object.values(CLASSES).flat())]
const VARIANTS = Object.keys(CLASSES)
const TRANSFORMS = ["upper", "bang", "wrap", "empty", "double"]
const RULES = ["altKey", "ctrlKey", true, false]
const TEXTS = ["x", "", "p\nq", "p\r\nq", "a\rb", "u\u2028v", "\u{1D400}z", "é", "\n", "p\nq\nr"]
const FILES = [{name: "z.bin", text: "\u0000\u0000"}, {name: "y.bin", text: "a\u0001\u0002"}, {name: "A.txt", text: "A"},
  {name: "E.txt", text: ""}, {name: "BAD.txt", text: "B"}, {name: "L.txt", text: "m\nn"}]

/** One program drawn from rng(SEED + index); `meta` keeps what the properties read from the input. */
function program(index: number) {
  const R = rng(SEED + index)
  const platform = R.chance(0.4) ? "mac" : "linux"
  const variant = R.pick(VARIANTS), alphabet = CLASSES[variant]
  const nLines = 1 + R.int(4)
  const lines: string[] = []
  for (let i = 0; i < nLines; i++) {
    let s = ""
    if (!R.chance(0.3)) { const n = 1 + R.int(4); for (let j = 0; j < n; j++) s += R.pick(alphabet) }
    lines.push(s)
  }
  const sepDraw = R.next()
  const sepKind = sepDraw < 0.4 ? "lf" : sepDraw < 0.7 ? "crlf-facet" : sepDraw < 0.85 ? "crlf-text" : "cr"
  const written = sepKind == "lf" ? "\n" : sepKind == "cr" ? "\r" : "\r\n"
  const doc = lines.join(written)
  // the character boundaries of cm6's document (UTF-16 offsets), and each one's line
  const bounds: number[] = [], lineOf: number[] = []
  let at = 0
  lines.forEach((l, i) => {
    let o = 0
    for (const ch of l) { bounds.push(at + o); lineOf.push(i); o += ch.length }
    bounds.push(at + l.length); lineOf.push(i)
    at += l.length + 1  // a line break counts one position whatever the separator (Text, mirrors/cm6/state)
  })
  const fi = R.int(bounds.length)
  const near = () => { const k = Math.min(bounds.length - 1, Math.max(0, fi - 3 + R.int(7))); return bounds[k] }
  // two drawn positions, different whenever the document has two boundaries (an empty replaced range throws)
  const pair = (): [number, number] => {
    let a = near(), b = near()
    if (a == b) { const k = bounds.indexOf(a); b = bounds[k + 1 < bounds.length ? k + 1 : Math.max(0, k - 1)] }
    return [a, b]
  }
  const nonEmpty = bounds.length > 1
  const sorted = (x: [number, number]): [number, number] => x[0] <= x[1] ? x : [x[1], x[0]]
  const focal = bounds[fi], focalLine = lineOf[fi]
  const lineStart = bounds[lineOf.indexOf(focalLine)], lineEnd = lineStart + lines[focalLine].length

  const feats: string[] = []
  const ext: any[] = [op("ext.trLog", {log: $("log"), show: ["sel", "userEvent", "doc"]})]
  const pre: any[] = []
  if (sepKind == "crlf-facet") { ext.push(op("ext.lineSeparator", {sep: "\r\n"})); feats.push("lineSeparator") }
  if (R.chance(0.5)) { ext.push(op("ext.allowMultiple")); feats.push("allowMultiple") }
  let inputFilter = false
  if (R.chance(0.35)) { ext.push(op("ext.clipFilter", {log: $("log"), facet: "input", name: "in", transform: R.pick(TRANSFORMS)})); inputFilter = true; feats.push("inputFilter") }
  if (R.chance(0.35)) { ext.push(op("ext.clipFilter", {log: $("log"), facet: "output", name: "out", transform: R.pick(TRANSFORMS)})); feats.push("outputFilter") }
  const readOnly = R.chance(0.12)
  if (readOnly) { ext.push(op("ext.readOnly")); feats.push("readOnly") }
  const fieldNames: string[] = []
  // a decoration set held in a StateField mapped through the changes (Q188); the program reads it with field.read
  const mapped = (name: string, ranges: any[], provide: string) => {
    pre.push(st(name, op("ext.decoField", {ranges, provide}))); ext.push($(name)); fieldNames.push(name)
  }
  if (R.chance(0.2) && nonEmpty) { const [f, t] = sorted(pair()); mapped("fAtomic", [{kind: "mark", from: f, to: t}], "atomicRanges"); feats.push("atomic") }
  const draggableWidgets: string[] = []
  if (R.chance(0.3)) {
    const specs: any[] = []
    const n = 1 + R.int(2)
    for (let i = 0; i < n; i++) {
      const name = "w" + i, ignore = R.pick(["all", "none", "notX", "inherit"])
      const spec: any = {kind: "widget", from: 0, name, ignore}
      if (R.chance(0.5) && nonEmpty) { const [f, t] = sorted(pair()); spec.from = f; spec.to = t } else spec.from = near()
      if (ignore != "inherit") { if (R.chance(0.2)) spec.hidden = true; if (R.chance(0.4)) { spec.draggable = true; draggableWidgets.push(name) } }
      specs.push(spec)
    }
    // RangeSet.of takes them sorted: by position, a point widget (startSide 1e8 + 1) before a replaced range starting
    // there (5e8 - 1, mirrors/cm6/view/src/decoration.ts:241, 254)
    specs.sort((a, b) => a.from - b.from || ("to" in a ? 1 : 0) - ("to" in b ? 1 : 0))
    mapped("fWidgets", specs, "decorations"); feats.push("widgets")
  }
  if (R.chance(0.12) && nonEmpty) { const [f, t] = sorted(pair()); mapped("fReplace", [{kind: "replace", from: f, to: t}], "decorations"); feats.push("replace") }
  if (R.chance(0.12)) {
    mapped("fBlock", [R.chance(0.5) ? {kind: "block", at: lineStart, name: "blk", side: -1} : {kind: "block", at: lineEnd, name: "blk", side: 1}], "decorations")
    feats.push("blockWidget")
  }
  if (R.chance(0.15)) { ext.push(R.chance(0.3) ? op("ext.rectangularSelection", {filter: "shift"}) : op("ext.rectangularSelection")); feats.push("rectangularSelection") }
  if (R.chance(0.15)) {
    ext.push(R.chance(0.5) ? op("ext.style", {log: $("log"), name: "style"})
      : op("ext.style", {log: $("log"), name: "style", give: true, sels: [pair(), pair()]}))
    feats.push("mouseSelectionStyle")
  }
  if (R.chance(0.15)) { ext.push(op("ext.predicate", {log: $("log"), facet: "clickAddsSelectionRange", name: "adds", rule: R.pick(RULES)})); feats.push("clickAddsSelectionRange") }
  if (R.chance(0.15)) { ext.push(op("ext.predicate", {log: $("log"), facet: "dragMovesSelection", name: "moves", rule: R.pick(RULES)})); feats.push("dragMovesSelection") }
  if (R.chance(0.1)) { ext.push(op("ext.wordChars", {chars: R.pick(["-", "é", "\u05D0"])})); feats.push("wordChars") }
  if (R.chance(0.2)) { ext.push(op("ext.lineWrapping")); feats.push("lineWrapping") }
  if (R.chance(0.1)) { ext.push(op("ext.lineNumbers")); feats.push("lineNumbers") }
  if (R.chance(0.15)) { pre.push(op("page.failingReader", {prefix: "BAD"})); feats.push("failingReader") }

  const ranges = (cursorChance: number) => {
    const n = 1 + R.int(3), rs: any[] = []
    for (let i = 0; i < n; i++) { if (R.chance(cursorChance)) { const x = near(); rs.push([x, x]) } else rs.push(R.chance(0.5) ? pair() : sorted(pair()).reverse()) }
    return op("selection.make", {ranges: rs, main: R.int(n)})
  }
  const focused = R.chance(0.85)
  if (focused) feats.push("focused")
  const decos = () => Object.fromEntries(fieldNames.map(f => [f, op("field.read", {view: V, field: $(f)})]))
  const steps: any[] = [
    st("log", op("list", {of: []})), st("errs", op("page.errors")), ...pre,
    st("v", op("view.create", {doc, extensions: ext, selection: ranges(0.5)})), adv(100),
    ...(focused ? [op("view.focus", {view: V}), adv(20), idle(), op("view.observerFlush", {view: V})] : []),
    st("init", rec({sel: selFull(), doc: docOf(), ...decos()})),
  ]
  const outActions: any[] = [], outLate: any[] = []
  const acts: any[] = []
  let lastCopy: string | null = null, lastDrag: string | null = null
  const nActs = 2 + R.int(5)
  const mods = () => { const m: any = {}; for (const k of ["shiftKey", "ctrlKey", "metaKey", "altKey"]) if (R.chance(0.15)) m[k] = true; return m }
  for (let i = 0; i < nActs; i++) {
    const kind = R.pick(["click", "click", "drag", "select", "copy", "copy", "cut", "paste", "paste", "dragstart", "dropText", "dropFiles", "dragend"])
    const r = (x: string) => x + i
    const inner: any[] = []
    let fields: any = {kind: label(kind)}
    const meta: any = {kind, i}
    if (kind == "click" || kind == "drag") {
      const detail = kind == "click" ? 1 + R.int(3) : 1, m = mods(), side = R.chance(0.5) ? 1 : -1
      const p1 = near()
      inner.push(st(r("pd"), mouse("mousedown", "underPoint", mpt(p1, side), {buttons: 1, detail, ...m})))
      if (kind == "drag") inner.push(mouse("mousemove", "document", mpt(near(), side), {buttons: 1, detail, ...m}), adv(16))
      inner.push(st(r("pu"), mouse("mouseup", "document", mpt(kind == "drag" ? near() : p1, side), {buttons: 0, detail, ...m})), adv(30))
      fields = {...fields, downPrevented: $(r("pd")), upPrevented: $(r("pu"))}
    } else if (kind == "select") {
      inner.push(op("view.dispatch", {view: V, specs: [rec({selection: ranges(0.6)})]}))
    } else if (kind == "copy" || kind == "cut") {
      inner.push(st(r("b"), selFull()), st(r("bd"), docOf()), st(r("d"), dt()), st(r("e"), clipEv(kind, $(r("d")))), st(r("c"), op("clip.read", {data: $(r("d"))})))
      fields = {...fields, before: $(r("b")), beforeDoc: $(r("bd")), prevented: $(r("e")), clip: $(r("c"))}
      lastCopy = r("d")
    } else if (kind == "paste") {
      let data: any
      if ((lastCopy || lastDrag) && R.chance(0.5)) { const v = lastCopy && (!lastDrag || R.chance(0.7)) ? lastCopy : lastDrag!; data = op("let", {value: $(v)}); meta.source = v }
      else { const t = R.next(); data = t < 0.6 ? dt({"text/plain": R.pick(TEXTS)}) : t < 0.8 ? dt() : dt({"text/uri-list": "http://a.b/"}) }
      inner.push(st(r("d"), data), st(r("c"), op("clip.read", {data: $(r("d"))})), st(r("e"), clipEv("paste", $(r("d")))))
      fields = {...fields, data: $(r("c")), prevented: $(r("e"))}
    } else if (kind == "dragstart") {
      const target = draggableWidgets.length && R.chance(0.5) ? {selector: ".w-" + R.pick(draggableWidgets)} : undefined
      inner.push(st(r("d"), dt()), st(r("e"), dragEv("dragstart", $(r("d")), undefined, {}, target)),
        st(r("g"), op("input.read", {view: V, fields: ["draggedRange"]})), st(r("c"), op("clip.read", {data: $(r("d"))})))
      fields = {...fields, prevented: $(r("e")), dragged: $(r("g")), clip: $(r("c"))}
      lastDrag = r("d")
    } else if (kind == "dropText") {
      const data = lastDrag && R.chance(0.5) ? $(lastDrag) : dt({Text: R.pick(TEXTS)})
      const m: any = {}; if (R.chance(0.25)) m.altKey = true; if (R.chance(0.25)) m.ctrlKey = true
      inner.push(st(r("e"), dragEv("drop", data, op("view.pointAt", {view: V, pos: near(), dx: 1}), m)))
      fields = {...fields, prevented: $(r("e"))}
    } else if (kind == "dropFiles") {
      const n = 1 + R.int(3), files = Array.from({length: n}, () => R.pick(FILES))
      inner.push(st(r("e"), dragEv("drop", op("clip.files", {files}), op("view.pointAt", {view: V, pos: near(), dx: 1}))))
      fields = {...fields, prevented: $(r("e"))}
      meta.files = files
    } else {
      inner.push(st(r("e"), dragEv("dragend", null)))
      fields = {...fields, prevented: $(r("e"))}
    }
    inner.push(st(r("r"), rec({...fields, sel: selFull(), doc: docOf(), ...decos()})))
    steps.push(st(r("a"), op("try", {steps: inner, mode: "okValueOrError", result: r("r")})))
    outActions.push($(r("a")))
    if (kind == "dropFiles") {
      steps.push(idle(), idle(), idle(), st(r("late"), rec({after: label(kind + i), sel: selFull(), doc: docOf(), ...decos()})))
      outLate.push($(r("late")))
    }
    acts.push(meta)
  }
  steps.push(st("lines", op("view.lineTexts", {view: V})))
  const input: any = {steps, out: {init: $("init"), actions: outActions, late: outLate, lines: $("lines"), log: $("log"), errors: $("errs")},
    case: "combo", variant, seed: SEED + index, note: [sepKind, ...feats].join(" ")}
  if (platform == "mac") input.platform = "mac"
  return {input, meta: {platform, sepKind, inputFilter, readOnly, acts}}
}

// --- the three properties, read from a program's input (meta) and output
const BINARY = /[\x00-\x08\x0e-\x1f]{2}/
function lineIndex(doc: string, sep: string, pos: number) { return doc.slice(0, pos).split(sep).length - 1 }
function properties(meta: any, output: any) {
  const res = {P1: false, P2: false, P3: false}
  const acts: any[] = output?.ok?.actions
  if (!acts) return res
  const sep = "\n"  // view.doc gives doc.toString(), whose breaks are "\n" under every separator
  meta.acts.forEach((m: any, k: number) => {
    const a = acts[k]?.ok
    if (m.kind == "dropFiles" && meta.inputFilter && !meta.readOnly && a && m.files.every((f: any) => BINARY.test(f.text))) res.P1 = true
    if (m.kind != "copy" || !a || !a.prevented) return
    const rs = a.before.ranges
    if (!rs.every((x: any) => x.anchor == x.head)) return
    const ls = new Set(rs.map((x: any) => lineIndex(a.beforeDoc, sep, x.head)))
    if (ls.size != 1) return
    const lineText = a.beforeDoc.split(sep)[[...ls][0] as number]
    // the pastes after it, up to the next copy or cut handled
    for (let j = k + 1; j < meta.acts.length; j++) {
      const n = meta.acts[j], b = acts[j]?.ok
      if ((n.kind == "copy" || n.kind == "cut") && b && b.prevented) break
      if (n.kind != "paste" || !b) continue
      if (meta.sepKind == "crlf-facet" && n.source == "d" + m.i) res.P2 = true
      if (lineText == "" && b.data.plain == "" && (b.data.types.includes("text/uri-list") ? false : true)) res.P3 = true
    }
  })
  return res
}

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engine = await b.stamp("linux"), engineMac = await b.stamp("mac")
  const write = fixtureWriter(FIXTURES, !!process.env.COMBO_OUT)
  const props: Promise<[string, any]>[] = []
  for (let i = 0; i < COUNT; i++) {
    const {input, meta} = program(i)
    input.engine = meta.platform == "mac" ? engineMac : engine
    const id = "F" + String(FIRST_ID + i).padStart(4, "0")
    const out = b.run(input, 60000)
    write(null as any, [], input, out, id)
    props.push(out.then(o => [id, properties(meta, o)] as [string, any], () => [id, {}] as [string, any]))
  }
  const all = await Promise.all(props)
  await b.close()
  for (const p of ["P1", "P2", "P3"]) {
    const ids = all.filter(([, r]) => r[p]).map(([id]) => id)
    console.log(`gen-combo: ${p} ${ids.length}: ${ids.join(" ")}`)
  }
  if (all.length != COUNT) throw new Error(`gen-combo: ${all.length} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
