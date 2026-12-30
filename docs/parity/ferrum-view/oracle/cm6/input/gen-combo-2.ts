// Generator of chunk `input` (ferrum-view), the second combination generator (docs/parity/ferrum-view/cards/
// spec-auditor.md "input combination generators"; docs/parity/ferrum-view/plan.md "S4, combinations rollout"; M131 of
// docs/decisions/method.md): programs that each draw several of the features read by the units of
// mirrors/cm6/view/src/input.ts outside lines 336 to 870 (InputState: handleEvent, runHandlers, keydown,
// ignoreDuringComposition, flushIOSKey, update; observers focus, blur, compositionstart, compositionupdate,
// compositionend, contextmenu; handlers.beforeinput; focusChangeTransaction, updateForFocusChange) and of domchange.ts
// (DOMChange, applyDOMChange, applyDOMChangeInner, applyDefaultInsert, findDiff), domobserver.ts (DOMObserver's
// selection and mutation reading, flush, delayAndroidKey; EditContextManager) and domreader.ts (DOMReader) at once,
// on a short document where the drawn features meet at one position (the focal position), then a sequence of those
// units' actions and reads of their results. Lines 336 to 870 of input.ts are the pilot's (gen-combo.ts). Each fixture
// has item_id null and behaviors []: no behavior row reads it. It appends to docs/parity/ferrum-view/fixtures/input.jsonl
// after gen-combo.ts's F1430 (fixtureWriter(path, false), ids from F1431); oracle/cm6/order.json runs it last in
// `input`'s list. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-combo-2.ts
// With COMBO_OUT=<file> it writes a new file there instead (the same ids), for a run with ORACLE_SEED_SALT set that
// must leave fixtures/input.jsonl alone. No known pair is named for this part (the card's section); at its end it
// prints, read from each program's input and output, the number of actions of each kind, the actions recorded as an
// error, the programs an error ended, and the ids of the programs whose output holds each of four crossings: C1 a
// transaction with userEvent "input.type.compose..." in a program with mapped decorations; C2 a change read from the
// DOM or the EditContext (userEvent starting "input") in a program with several selection ranges; C3 a transaction
// with userEvent "input.type" or "input.type.compose..." in a program on an android page with an EditContext; C4 an
// input handler's call in a program with a line separator "\r\n" or a lone "\r".
//
// Each fixture is a program of interp.ts (its header documents every op), run in the page of tools/cm6/browser.ts of
// its platform, each program in a fresh document and realm. Trusted input (input.text, input.key, input.compose,
// input.touch) runs between steps: it is never inside a `try` (tools/cm6/program.ts "Ops between steps"), so an action
// of trusted input is its between ops followed by a `try` (mode okValueOrError) that advances the clock and reads the
// results; every other action (a dispatch, an untrusted event fired with event.fire, an EditContext event, a direct
// internal.applyChange, a focus change, setTabFocusMode) runs inside its `try` with the reads, so that a step that
// throws (a position past the shortened document, a handler that throws) records its error and the program goes on.
// The touch points and the points of no other action are pixels the generator computes from the drawn position's line
// and column (the page's metrics: line height 22.39 px, 8 px per character of these classes but 16 for 中 and U+1F600,
// docs/parity/ferrum-view/oracle/cm6/metrics.json), not read from cm6: a trusted op's arguments are data.
//
// Seed: 20261231 (rng of @harness/lib, reseeded by ORACLE_SEED_SALT): each program draws from rng(SEED + its index).
// Count: COUNT (200) programs, F1431 to F1630, checked at the end.
// Draws per program (each independent unless said):
//   platform: linux (0.35), mac (0.2), android (0.25), ios (0.1), safari (0.1) (the units read browser.mac, android,
//     ios, safari and chrome: input.ts:161, :171, :239, :985, :1000, :1007; domchange.ts:58, :94, :111, :132, :193;
//     domobserver.ts:76, :87, :197, :417); on android, page.editContextOff before the view (0.3; condition: android
//     only, the op has no effect elsewhere), else the view has an EditContextManager (domobserver.ts:87);
//   the document: 1 to 4 lines of 0 to 4 characters of one text class (variant): "ascii" (letters, a space, a
//     period), "bmp" (é, 中, ß), "astral" (U+1D400, U+1F600 among letters), "rtl" (Hebrew letters and a space),
//     "combining" (e and U+0301), "mixed" (the characters of all of them); a line is empty with chance 0.3;
//   the separator: "\n" (0.4); "\r\n" with EditorState.lineSeparator "\r\n" (0.3); "\r\n" written into the document
//     with no lineSeparator (0.15: cm6 splits it, the document's breaks are "\n"); a lone "\r" (0.15);
//   the focal position: a character boundary of the document; every drawn position is a boundary within three
//     boundaries of it (the separator's two units never split);
//   extensions, each with its chance: allowMultipleSelections (0.5); readOnly (0.12); editable false (0.08); atomic
//     ranges, one range over the focal position (0.2); inline widgets (0.3), one or two, each a point widget or a
//     replaced range, ignoreEvent "all", "none", "notX" or "inherit", hidden (0.2); a replace decoration without widget
//     (0.12); a block widget at the focal line's start (side -1) or end (side 1) (0.12): each of the atomic ranges, the
//     inline widgets, the replace decoration and the block widget comes from its own ext.decoField (a StateField mapped
//     through each transaction's changes, Q188) and is read with field.read after the view's creation and after each
//     action; input handlers (0.35), one or two, each act pass, take, truthy, upper, memo, prefixThenInsert, stale or
//     throw; a keymap entry (0.25) for Enter, Backspace, Delete, Tab, Escape or a, returning true or false; DOM event
//     handlers (0.2) for keydown, beforeinput, compositionstart, compositionend, focus and blur (each present with
//     chance 0.5), returning true, false or nothing; observers (0.15) for the same types; focusChangeEffect (0.2),
//     one giving an effect and one giving null; contentAttributes (0.15) autocorrect "on" or autocapitalize "on"
//     (domchange.ts:94 and input.ts:177 read them); lineWrapping (0.25; domchange.ts:63 and :123 read it); lineNumbers
//     (0.1);
//   the selection: 1 to 3 ranges (cursors with chance 0.5 each), its main index drawn; focus (0.85);
//   the actions: 2 to 6, each one of (the EditContext's ec.* actions only in a program whose view has an
//     EditContextManager, the condition that keeps the op from throwing):
//     type (input.text of "x", "é", U+1D400, "ab", " ", ". ", "中", "\n", U+2028 or "e\u0301"); key (input.key Enter
//     with text "\r", Backspace, Delete, Tab, Escape, an arrow key, Home, End or "a", modifiers shift, ctrl, alt, meta
//     each with chance 0.15, alt dropped after its draw for ArrowLeft, ArrowRight and Home (Chromium's Back, Forward
//     and Home page accelerators) and shift dropped after its draw for Delete with ctrl (Chromium's Clear browsing
//     data accelerator): they navigate the runner's page, the condition that keeps a program valid);
//     compose (input.compose of one to three updates of growing text among the type texts, then with chance 0.7 a
//     commit by input.text, else the composition left open for the next action); touch
//     (input.touch start at the point of a drawn position, then end; one per program, a second touch drawn becomes a
//     type action: two taps fall within the browser's double-tap interval of real time, and the selection a second
//     tap left differed between two runs of one program in a first draft); untrusted key (event.fire keydown or keyup, a
//     KeyboardEvent with key and keyCode of the key list, isComposing true, false or absent, keyCode 229 with chance
//     0.15, synthetic with chance 0.15); untrusted composition (event.fire compositionstart, compositionupdate or
//     compositionend, a CompositionEvent); beforeinput (event.fire of an InputEvent: inputType insertText,
//     insertCompositionText, deleteContentBackward, deleteContentForward, insertParagraph or insertLineBreak, data
//     drawn, isComposing true or false); contextmenu (event.fire, a MouseEvent); focus or blur (view.focus,
//     view.blur); tab mode (view.setTabFocusMode with no argument, true, false or 2000); select (a dispatched selection
//     of 1 to 3 ranges, cursors with chance 0.6); change (a dispatched change: an insertion of a type text or a
//     deletion between two drawn positions); applyChange (internal.applyChange, the EditContext's change as cm6's
//     manager hands it to applyDOMChangeInner, from and to drawn, lines of a type text, the selection after it null or
//     a cursor after the insert); ec text (ec.textupdate of a drawn range and type text, the context's selection after
//     the insert); ec composition (ec.event compositionstart or compositionend). Each action is followed, inside its
//     `try`, by a clock advance of 0, 20 or 60 ms (the 10 ms focus check, the 50 ms composition check, the iOS key's
//     50 ms timer).
// Each action's record: its kind (a label), the selection (view.selectionFull), the document, view.composing,
// view.hasFocus, the InputState fields lastKeyCode, composing, compositionFirstChange, compositionPendingKey,
// compositionPendingChange, tabFocusMode, notifiedFocused, touchActive, pendingIOSKey, delayedAndroidKey and
// delayedFlush, the defaultPrevented of a fired event, the ranges of each mapped field, and on a view with an
// EditContextManager its text, selection and composing (ec.read). The program's out: the first record, the actions,
// the line texts at the end, the transaction log (ext.trLog: sel, userEvent, doc), the handlers' log and the page's
// uncaught errors (page.errors).
// Not drawn: a document taller than the editor (the program's features meet at one position on a short document;
// the select-all branch over the viewport's gaps, domchange.ts:57-67, needs a tall one and keeps its per-item
// fixtures); a theme giving a line a larger font (the units read geometry only through coordsAtPos at a touch,
// domchange.ts:68-69, which lineWrapping and the drawn lines already move).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: empty lines, an empty document, a deletion (change, applyChange and ec text with empty text), a
//     composition update after the composition ended, compositionend with no composition;
//   single element / many: one to three ranges, one or two input handlers, one or two widgets, one to three composition
//     updates, two to six actions;
//   equal and duplicate elements: ranges drawn at the same position (merged by cm6), the same key twice, two cursors
//     on one line, a composition start during a composition;
//   adjacent, overlapping, nested: widgets, atomic ranges, replaced ranges, selections and changes drawn within three
//     boundaries of one position, so they touch, overlap or nest;
//   unsorted input: ranges with anchor after head, a main index other than the first, a deletion drawn backward
//     (sorted before it is dispatched: a ChangeSet needs from <= to);
//   boundaries: the document's start and end, line starts and ends, clock advances of 0, 20 and 60 ms around the
//     timers of 10 and 50 ms;
//   consumer and extreme values: the input handlers' acts the chunk's fixtures use (closeBrackets-like "take",
//     "upper"), keyCode 229 and synthetic key events, setTabFocusMode(2000) (temporarilySetTabFocusMode), the period
//     an Android keyboard puts in place of a double space (". " typed and as an EditContext update);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the variants above; "\r\n" and lone "\r" separators; "\n",
//     U+2028, U+1D400 and a combining sequence in typed, composed and EditContext texts;
//   100 times the typical size: not applicable (the generator crosses features on short documents where they meet).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng} from "@harness/lib"

const FIXTURES = process.env.COMBO_OUT || "docs/parity/ferrum-view/fixtures/input.jsonl"
const SEED = 20261231
const FIRST_ID = 1431
const COUNT = 200
const LINE_HEIGHT = 22.390625

// --- program builders (as in gen-combo.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const adv = (ms: number) => op("clock.advance", {ms})
const rec = (o: any) => op("record", {of: o})
const label = (text: string) => op("label", {text})
const selFull = () => op("view.selectionFull", {view: V})
const docOf = () => op("view.doc", {view: V})
const fire = (type: string, cls: string, init: any, define?: any) =>
  op("event.fire", {view: V, type, class: cls, init: rec({bubbles: true, cancelable: true, ...init}), ...(define ? {define} : {})})

const CLASSES: Record<string, string[]> = {
  ascii: ["a", "b", ".", " "],
  bmp: ["é", "中", "ß", "a"],
  astral: ["\u{1D400}", "\u{1F600}", "a", "b"],
  rtl: ["\u05D0", "\u05D1", "\u05D2", " "],
  combining: ["e", "\u0301", "a", " "],
}
CLASSES.mixed = [...new Set(Object.values(CLASSES).flat())]
const VARIANTS = Object.keys(CLASSES)
const TEXTS = ["x", "é", "\u{1D400}", "ab", " ", ". ", "中", "\n", "\u2028", "e\u0301"]
const WIDE = new Set(["中", "\u{1F600}"])
const KEYS: [string, string, number, string?][] = [["Enter", "Enter", 13, "\r"], ["Backspace", "Backspace", 8], ["Delete", "Delete", 46],
  ["Tab", "Tab", 9], ["Escape", "Escape", 27], ["ArrowLeft", "ArrowLeft", 37], ["ArrowRight", "ArrowRight", 39], ["ArrowUp", "ArrowUp", 38],
  ["ArrowDown", "ArrowDown", 40], ["Home", "Home", 36], ["End", "End", 35], ["a", "KeyA", 65, "a"]]
const ACTS = ["pass", "take", "truthy", "upper", "memo", "prefixThenInsert", "stale", "throw"]
const INPUT_TYPES = ["insertText", "insertCompositionText", "deleteContentBackward", "deleteContentForward", "insertParagraph", "insertLineBreak"]
const IN_FIELDS = ["lastKeyCode", "composing", "compositionFirstChange", "compositionPendingKey", "compositionPendingChange", "tabFocusMode",
  "notifiedFocused", "touchActive", "pendingIOSKey", "delayedAndroidKey", "delayedFlush"]

/** One program drawn from rng(SEED + index); `meta` keeps what the summary reads from the input. */
function program(index: number) {
  const R = rng(SEED + index)
  const pd = R.next()
  const platform = pd < 0.35 ? "linux" : pd < 0.55 ? "mac" : pd < 0.8 ? "android" : pd < 0.9 ? "ios" : "safari"
  const ecOff = platform == "android" && R.chance(0.3)
  const hasEC = platform == "android" && !ecOff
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
  // the character boundaries of cm6's document (UTF-16 offsets), each one's line and pixel column
  const bounds: number[] = [], lineOf: number[] = [], xOf: number[] = []
  let at = 0
  lines.forEach((l, i) => {
    let o = 0, x = 0
    for (const ch of l) { bounds.push(at + o); lineOf.push(i); xOf.push(x); o += ch.length; x += WIDE.has(ch) ? 16 : ch == "\u0301" ? 0 : 8 }
    bounds.push(at + l.length); lineOf.push(i); xOf.push(x)
    at += l.length + 1  // a line break counts one position whatever the separator (Text, mirrors/cm6/state)
  })
  const fi = R.int(bounds.length)
  const nearK = () => Math.min(bounds.length - 1, Math.max(0, fi - 3 + R.int(7)))
  const near = () => bounds[nearK()]
  const pair = (): [number, number] => {
    let a = near(), b = near()
    if (a == b) { const k = bounds.indexOf(a); b = bounds[k + 1 < bounds.length ? k + 1 : Math.max(0, k - 1)] }
    return [a, b]
  }
  const nonEmpty = bounds.length > 1
  const sorted = (x: [number, number]): [number, number] => x[0] <= x[1] ? x : [x[1], x[0]]
  const focalLine = lineOf[fi]
  const lineStart = bounds[lineOf.indexOf(focalLine)], lineEnd = lineStart + lines[focalLine].length

  const feats: string[] = [platform]
  if (ecOff) feats.push("editContextOff")
  if (hasEC) feats.push("editContext")
  const ext: any[] = [op("ext.trLog", {log: $("log"), show: ["sel", "userEvent", "doc"]})]
  const pre: any[] = []
  if (ecOff) pre.push(op("page.editContextOff"))
  if (sepKind == "crlf-facet") { ext.push(op("ext.lineSeparator", {sep: "\r\n"})); feats.push("lineSeparator") }
  if (R.chance(0.5)) { ext.push(op("ext.allowMultiple")); feats.push("allowMultiple") }
  if (R.chance(0.12)) { ext.push(op("ext.readOnly")); feats.push("readOnly") }
  if (R.chance(0.08)) { ext.push(op("ext.editable", {value: false})); feats.push("notEditable") }
  const fieldNames: string[] = []
  // a decoration set held in a StateField mapped through the changes (Q188); the program reads it with field.read
  const mapped = (name: string, ranges: any[], provide: string) => {
    pre.push(st(name, op("ext.decoField", {ranges, provide}))); ext.push($(name)); fieldNames.push(name)
  }
  if (R.chance(0.2) && nonEmpty) { const [f, t] = sorted(pair()); mapped("fAtomic", [{kind: "mark", from: f, to: t}], "atomicRanges"); feats.push("atomic") }
  let blockBefore = false
  if (R.chance(0.3)) {
    const specs: any[] = []
    const n = 1 + R.int(2)
    for (let i = 0; i < n; i++) {
      const name = "w" + i, ignore = R.pick(["all", "none", "notX", "inherit"])
      const spec: any = {kind: "widget", from: 0, name, ignore}
      if (R.chance(0.5) && nonEmpty) { const [f, t] = sorted(pair()); spec.from = f; spec.to = t } else spec.from = near()
      if (ignore != "inherit" && R.chance(0.2)) spec.hidden = true
      specs.push(spec)
    }
    mapped("fWidgets", specs, "decorations"); feats.push("widgets")
  }
  if (R.chance(0.12) && nonEmpty) { const [f, t] = sorted(pair()); mapped("fReplace", [{kind: "replace", from: f, to: t}], "decorations"); feats.push("replace") }
  if (R.chance(0.12)) {
    blockBefore = R.chance(0.5)
    mapped("fBlock", [blockBefore ? {kind: "block", at: lineStart, name: "blk", side: -1} : {kind: "block", at: lineEnd, name: "blk", side: 1}], "decorations")
    feats.push("blockWidget")
  }
  let handlersN = 0
  if (R.chance(0.35)) {
    handlersN = 1 + R.int(2)
    for (let i = 0; i < handlersN; i++) ext.push(op("ext.inputHandler", {log: $("hl"), name: "ih" + i, act: R.pick(ACTS)}))
    feats.push("inputHandler")
  }
  if (R.chance(0.25)) { const k = R.pick(["Enter", "Backspace", "Delete", "Tab", "Escape", "a"]); ext.push(op("ext.keymap", {log: $("hl"), key: k, name: "km", returns: R.chance(0.5)})); feats.push("keymap") }
  const handlerMap = (prefix: string) => {
    const m: any = {}
    for (const t of ["keydown", "beforeinput", "compositionstart", "compositionend", "focus", "blur"]) if (R.chance(0.5)) {
      const r = R.next(); m[t] = {name: prefix + t, ...(r < 0.3 ? {returns: true} : r < 0.6 ? {returns: false} : {})}
    }
    return m
  }
  if (R.chance(0.2)) { ext.push(op("ext.handlers", {log: $("hl"), kind: "handlers", map: handlerMap("h:")})); feats.push("domEventHandlers") }
  if (R.chance(0.15)) { ext.push(op("ext.handlers", {log: $("hl"), kind: "observers", map: handlerMap("o:")})); feats.push("domEventObservers") }
  if (R.chance(0.2)) {
    pre.push(st("eff", op("effect.define")))
    ext.push(op("ext.focusChangeEffect", {effect: $("eff"), name: "F"}), op("ext.focusChangeEffect", {effect: $("eff"), name: "N", returnsNull: true}))
    feats.push("focusChangeEffect")
  }
  if (R.chance(0.15)) { ext.push(op("ext.contentAttributes", {attrs: R.chance(0.5) ? {autocorrect: "on"} : {autocapitalize: "on"}})); feats.push("contentAttributes") }
  const wrapping = R.chance(0.25)
  if (wrapping) { ext.push(op("ext.lineWrapping")); feats.push("lineWrapping") }
  const gutter = R.chance(0.1)
  if (gutter) { ext.push(op("ext.lineNumbers")); feats.push("lineNumbers") }

  const ranges = (cursorChance: number) => {
    const n = 1 + R.int(3), rs: any[] = []
    for (let i = 0; i < n; i++) { if (R.chance(cursorChance)) { const x = near(); rs.push([x, x]) } else rs.push(R.chance(0.5) ? pair() : sorted(pair()).reverse()) }
    return {make: op("selection.make", {ranges: rs, main: R.int(n)}), n}
  }
  const initSel = ranges(0.5)
  if (initSel.n > 1) feats.push("multiRange")
  const focused = R.chance(0.85)
  if (focused) feats.push("focused")
  const reads = () => {
    const o: any = {sel: selFull(), doc: docOf(), composing: op("view.composing", {view: V}), hasFocus: op("view.hasFocus", {view: V}),
      input: op("input.read", {view: V, fields: IN_FIELDS})}
    for (const f of fieldNames) o[f] = op("field.read", {view: V, field: $(f)})
    if (hasEC) o.context = op("ec.read", {view: V, fields: ["text", "selection", "composing"]})
    return o
  }
  const steps: any[] = [
    st("log", op("list", {of: []})), st("hl", op("list", {of: []})), st("errs", op("page.errors")), ...pre,
    st("v", op("view.create", {doc, extensions: ext, selection: initSel.make})), adv(100),
    ...(focused ? [op("view.focus", {view: V}), adv(20)] : []),
    st("init", rec(reads())),
  ]
  const outActions: any[] = []
  const acts: any[] = []
  const nActs = 2 + R.int(5)
  const KINDS = ["type", "type", "key", "key", "compose", "compose", "touch", "ukey", "ucomp", "beforeinput", "contextmenu", "focus",
    "tabMode", "select", "change", "applyChange", ...(hasEC ? ["ecText", "ecText", "ecComp"] : [])]
  const pointOf = (k: number) => {
    const y = 4 + lineOf[k] * LINE_HEIGHT + LINE_HEIGHT / 2 + (blockBefore && lineOf[k] >= focalLine ? 30 : 0)
    return {x: Math.round((gutter ? 30 : 0) + 6 + xOf[k] + 2), y: Math.round(y)}
  }
  let touched = false
  for (let i = 0; i < nActs; i++) {
    // one touch per program: a second tap comes within the browser's double-tap interval of real time, and the
    // selection it leaves differed between two runs of one program (F1500 at seed 20261231, a first draft)
    let kind = R.pick(KINDS)
    if (kind == "touch" && touched) kind = "type"
    if (kind == "touch") touched = true
    const r = (x: string) => x + i
    const outside: any[] = [], inner: any[] = []
    const fields: any = {kind: label(kind)}
    if (kind == "type") {
      outside.push(op("input.text", {text: R.pick(TEXTS)}))
    } else if (kind == "key") {
      const [key, code, keyCode, text] = R.pick(KEYS)
      let m = 0
      for (const bit of [8, 2, 1, 4]) if (R.chance(0.15)) m |= bit
      // Alt with ArrowLeft, ArrowRight or Home is Chromium's Back, Forward or Home page accelerator, and Ctrl+Shift+Delete
      // its Clear browsing data accelerator: Alt+Home and Ctrl+Shift+Delete navigated the runner's page and failed the
      // program (probe-combo2-accelerators.mts: 3 of 3 runs on linux, safari and android pages), at a time that depends
      // on the browser; the bit is dropped after it is drawn, so no other draw moves
      if (m & 1 && ["ArrowLeft", "ArrowRight", "Home"].includes(key)) m &= ~1
      if ((m & 10) == 10 && key == "Delete") m &= ~8
      outside.push(op("input.key", {key, code, keyCode, ...(text && !(m & 6) ? {text} : {}), ...(m ? {modifiers: m} : {})}))
    } else if (kind == "compose") {
      const n = 1 + R.int(3)
      let t = ""
      for (let j = 0; j < n; j++) { t += R.pick(TEXTS.filter(x => x != "\n")); outside.push(op("input.compose", {text: t, start: t.length, end: t.length})) }
      if (R.chance(0.7)) outside.push(op("input.text", {text: t}))
    } else if (kind == "touch") {
      outside.push(op("input.touch", {type: "start", points: [pointOf(nearK())]}), op("input.touch", {type: "end"}))
    } else if (kind == "ukey") {
      const [key, , keyCode] = R.pick(KEYS)
      const init: any = {key}
      const ic = R.next(); if (ic < 0.33) init.isComposing = true; else if (ic < 0.66) init.isComposing = false
      if (R.chance(0.15)) init.shiftKey = true
      const define: any = {keyCode: R.chance(0.15) ? 229 : keyCode}
      if (R.chance(0.15)) define.synthetic = true
      inner.push(st(r("e"), fire(R.chance(0.8) ? "keydown" : "keyup", "KeyboardEvent", init, define)))
      fields.prevented = $(r("e"))
    } else if (kind == "ucomp") {
      inner.push(st(r("e"), fire(R.pick(["compositionstart", "compositionupdate", "compositionend"]), "CompositionEvent", {data: R.pick(TEXTS)})))
      fields.prevented = $(r("e"))
    } else if (kind == "beforeinput") {
      const inputType = R.pick(INPUT_TYPES)
      inner.push(st(r("e"), fire("beforeinput", "InputEvent", {inputType, data: inputType.startsWith("insert") ? R.pick(TEXTS) : null, isComposing: R.chance(0.3)})))
      fields.prevented = $(r("e"))
    } else if (kind == "contextmenu") {
      inner.push(st(r("e"), fire("contextmenu", "MouseEvent", {button: 2})))
      fields.prevented = $(r("e"))
    } else if (kind == "focus") {
      inner.push(R.chance(0.5) ? op("view.focus", {view: V}) : op("view.blur", {view: V}))
    } else if (kind == "tabMode") {
      const t = R.next()
      inner.push(t < 0.25 ? op("view.setTabFocusMode", {view: V}) : op("view.setTabFocusMode", {view: V, to: t < 0.5 ? true : t < 0.75 ? false : 2000}))
    } else if (kind == "select") {
      inner.push(op("view.dispatch", {view: V, specs: [rec({selection: ranges(0.6).make})]}))
    } else if (kind == "change") {
      const [f, t] = sorted(pair())
      const spec = R.chance(0.5) ? {changes: {from: f, insert: R.pick(TEXTS)}} : {changes: {from: f, to: t}}
      inner.push(op("view.dispatch", {view: V, specs: [spec]}))
    } else if (kind == "applyChange") {
      const [f, t] = R.chance(0.5) ? sorted(pair()) : (() => { const x = near(); return [x, x] })()
      const text = R.chance(0.2) ? "" : R.pick(TEXTS)
      const lns = text.split("\n")
      const len = text.length
      inner.push(st(r("e"), op("internal.applyChange", {view: V, from: f, to: t, lines: lns, sel: R.chance(0.5) ? null : [f + len, f + len]})))
      fields.handled = $(r("e"))
    } else if (kind == "ecText") {
      const [f, t] = R.chance(0.5) ? sorted(pair()) : (() => { const x = near(); return [x, x] })()
      const text = R.chance(0.2) ? "" : R.pick(TEXTS)
      inner.push(op("ec.textupdate", {view: V, start: f, end: t, text, selStart: f + text.length}))
    } else {
      inner.push(op("ec.event", {view: V, type: R.pick(["compositionstart", "compositionend"])}))
    }
    inner.push(adv(R.pick([0, 20, 60])), st(r("r"), rec({...fields, ...reads()})))
    steps.push(...outside, st(r("a"), op("try", {steps: inner, mode: "okValueOrError", result: r("r")})))
    outActions.push($(r("a")))
    acts.push(kind)
  }
  steps.push(st("lines", op("view.lineTexts", {view: V})))
  const input: any = {steps, out: {init: $("init"), actions: outActions, lines: $("lines"), log: $("log"), handlers: $("hl"), errors: $("errs")},
    case: "combo2", variant, seed: SEED + index, note: [sepKind, ...feats].join(" ")}
  if (platform != "linux") input.platform = platform
  return {input, meta: {platform, sepKind, hasEC, multi: initSel.n > 1, mappedFields: fieldNames.length > 0, handlersN, acts}}
}

// --- the summary, read from a program's input (meta) and output
function crossings(meta: any, output: any) {
  const res = {C1: false, C2: false, C3: false, C4: false}
  const ok = output?.ok
  if (!ok) return res
  const evs: string[] = (ok.log ?? []).map((e: any) => e?.userEvent).filter((u: any) => typeof u == "string")
  if (meta.mappedFields && evs.some(u => u.startsWith("input.type.compose"))) res.C1 = true
  if (meta.multi && evs.some(u => u.startsWith("input"))) res.C2 = true
  if (meta.hasEC && evs.some(u => u.startsWith("input.type"))) res.C3 = true
  if ((meta.sepKind == "crlf-facet" || meta.sepKind == "cr") && meta.handlersN && (ok.handlers ?? []).some((e: any) => Array.isArray(e) && /^ih\d$/.test(e[0]))) res.C4 = true
  return res
}

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engines: Record<string, any> = {}
  for (const p of ["linux", "mac", "android", "ios", "safari"]) engines[p] = await b.stamp(p as any)
  const write = fixtureWriter(FIXTURES, !!process.env.COMBO_OUT)
  const results: Promise<[string, any, any]>[] = []
  for (let i = 0; i < COUNT; i++) {
    const {input, meta} = program(i)
    input.engine = engines[meta.platform]
    const id = "F" + String(FIRST_ID + i).padStart(4, "0")
    const out = b.run(input, 60000)
    write(null as any, [], input, out, id)
    results.push(out.then(o => [id, meta, o] as [string, any, any], () => [id, meta, null] as [string, any, any]))
  }
  const all = await Promise.all(results)
  await b.close()
  const kinds: Record<string, number> = {}, errs: Record<string, number> = {}
  let actionErrors = 0, programErrors = 0
  const cross: Record<string, string[]> = {C1: [], C2: [], C3: [], C4: []}
  for (const [id, meta, o] of all) {
    for (const k of meta.acts) kinds[k] = (kinds[k] ?? 0) + 1
    if (!o || !o.ok) { programErrors++; continue }
    o.ok.actions.forEach((a: any, k: number) => { if (a && "error" in a) { actionErrors++; errs[meta.acts[k]] = (errs[meta.acts[k]] ?? 0) + 1 } })
    const c: any = crossings(meta, o)
    for (const p in cross) if (c[p]) cross[p].push(id)
  }
  console.log(`gen-combo-2: actions ${JSON.stringify(kinds)}`)
  console.log(`gen-combo-2: action errors ${actionErrors} ${JSON.stringify(errs)}; programs ended by an error ${programErrors}`)
  for (const p in cross) console.log(`gen-combo-2: ${p} ${cross[p].length}: ${cross[p].join(" ")}`)
  if (all.length != COUNT) throw new Error(`gen-combo-2: ${all.length} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
