// Generator of chunk `input` (ferrum-view), S4 matcher part 3 (docs/parity/ferrum-view/cards/spec-auditor.md "input
// matcher, part 3"): fixtures for the entries of docs/parity/ferrum-view/raw/input-blind.jsonl whose `cm6` lies in
// domchange.ts, domobserver.ts and the other files of D8's rows (editorview.ts, extension.ts, gutter.ts, the widgets'
// ignoreEvent) and in @codemirror/state's column.ts, that earlier fixtures did not cross, and for the rows of those
// files that rested on browser.android, which the runner now sets: under android the view has an EditContextManager
// (mirrors/cm6/view/src/domobserver.ts:87), reached by trusted input.text and input.compose on a focused view
// (section T) and by events dispatched on its EditContext (the ec.* ops, section E). It appends to
// docs/parity/ferrum-view/fixtures/input.jsonl after gen-s4-2.ts's F0946 (fixtureWriter(path, false), ids from F0947);
// oracle/cm6/order.json runs it after gen-s4-2.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-s4-3.ts
// With DRY=1 it prints each case's output and writes nothing.
// Each fixture is a program of interp.ts (its header documents every op; this part's ops are under "S4 part 3"), run
// in the page of tools/cm6/browser.ts (android unless the input names another platform), each program in a fresh
// document and realm.
//
// Seed: 20261230 (rng of @harness/lib; no case draws from it: every input is fixed). Count: in the `COUNT` constant
// below, checked at the end. Sections: T (trusted input through the EditContext), E (events dispatched on the
// EditContext: text updates the browser would send for an input method's edits, Android's key-like edits, line
// breaks and text classes in the update, empty updates, character bounds, formats, composition events, the handler
// table, selection bounds), P (a change pending after the DOM path's compositionend, linux), A (announcements and
// destroy), G (gutter handlers over joined and taller line blocks, handler chaining), R (rectangular selection over
// multi-code-point clusters).
// Variants: a case whose output holds positions runs on the ASCII document and on variant "astral", where U+1D400 (two
// UTF-16 units) replaces the first character, so every position the case names at or after 1 moves one unit right
// and names the same character.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an empty format list (clears), an empty character-bounds range, a text update that changes nothing,
//     compositionend with no composition;
//   single element / many: one cursor and two (in one text node and on two lines), one format and five;
//   equal and duplicate elements: the same handlers object given to two lineNumbers configs; a composition start during
//     a composition;
//   adjacent, overlapping, nested: formats touching end to start; a fold joining two lines under one gutter element;
//   unsorted input: formats out of order (the throw), a backward selection whose anchor lies past the window;
//   boundaries: 49 and 50 ms after compositionend, the EditContext window's edges (a selection anchor 23000 units
//     before the head in a 30000-unit document), the viewport's edge for character bounds (a 2000-line document);
//   consumer and extreme values: Android's Enter, Backspace and Delete edits, the period an Android keyboard inserts at
//     a double space, capitalized format values of Chromium before 2025;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: variant "astral"; "\r\n", "\r" and U+2028 inside update texts;
//     a split surrogate pair, a combining mark, a ZWJ sequence and a regional-indicator pair in update texts and in
//     the rectangle's lines;
//   100 times the typical size: a 30000-unit document (the EditContext window), a 2000-line document.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 947
const DRY = !!process.env.DRY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const L = (as = "log") => st(as, op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const copy = (log = "log") => op("copy", {of: $(log)})
const rec = (o: any) => op("record", {of: o})
const lbl = (text: string, log = "log") => op("array.push", {of: $(log), value: op("label", {text})})
const mount = (doc: any, extensions: any[] = [], selection?: any) =>
  [st("v", op("view.create", {doc, extensions, ...(selection !== undefined ? {selection} : {})})), adv(100)]
const focus = () => op("view.focus", {view: V})
const dispatch = (...specs: any[]) => op("view.dispatch", {view: V, specs})
const listener = (log = "log") => op("ext.updateListener", {log: $(log), name: "L", show: ["changes", "selection", "userEvent"]})
const handler = (act = "pass", log = "log") => op("ext.inputHandler", {log: $(log), name: "H", act})
const ecRead = (fields: string[]) => op("ec.read", {view: V, fields})
const inRead = (fields: string[]) => op("input.read", {view: V, fields})
const tu = (start: number, end: number, text: string, selStart: number, selEnd?: number) =>
  op("ec.textupdate", {view: V, start, end, text, selStart, ...(selEnd !== undefined ? {selEnd} : {})})
const doc = () => op("view.doc", {view: V})
const lineTexts = () => op("view.lineTexts", {view: V})
const sel = () => op("view.selection", {view: V})
const comp = () => op("view.composing", {view: V})
const keyLog = (log = "log") => op("ext.handlers", {log: $(log), kind: "observers", map: {keydown: {name: "kd", show: ["keyCode", "synthetic"]}}})
const ASTRAL = "\u{1D400}"
/** The variants of a case whose output holds positions: [name, the shift of every position at or after 1, the doc map]. */
const VARIANTS: [string, number, (s: string) => string][] = [["ascii", 0, s => s], ["astral", 1, s => ASTRAL + s.slice(1)]]
const COUNT = 98

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engines: Record<string, any> = {}
  for (const p of ["android", "linux"]) engines[p] = await b.stamp(p as any)
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  let n = 0
  const dry: Promise<void>[] = []
  const B = (...xs: string[]) => xs.map(x => "view." + x)
  /** One fixture: a program of `steps` and the `out` template (absent: every variable a step names, but `v` and `log`). */
  const F = (behaviors: string[], name: string, steps: any[], out?: any, extra: any = {}) => {
    for (const x of behaviors) if (!ITEM[x] && !DRY) throw new Error("gen-s4-3: unknown behavior " + x)
    if (out === undefined) out = Object.fromEntries(steps.filter(s => s && s.as && !["v", "log", "cell", "tl"].includes(s.as)).map(s => [s.as, $(s.as)]))
    const platform = extra.platform ?? "android"
    const input = {steps, out, case: name, ...extra, platform, engine: engines[platform]}
    const id = "F" + String(FIRST_ID + n).padStart(4, "0")
    if (DRY) dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, extra.variant ?? "", extra.note ?? "", JSON.stringify(r))))
    else write!(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), id)
    n++
  }

  // ======== T. trusted input through the EditContext (domobserver.ts:577-628 reached by the browser's own events)
  for (const [variant, q, d] of VARIANTS) {
    F(B("EditContextManager.constructor.B1", "EditContextManager.constructor.B5", "applyDOMChangeInner.B7", "applyDefaultInsert.B2",
        "applyDefaultInsert.B12", "EditorView.inputHandler.B1"), "T.insert",
      [L(), L("tl"), ...mount(d("abc"), [listener(), handler(), op("ext.trLog", {log: $("tl"), show: ["scroll"]})], {anchor: 3 + q}), focus(),
       st("before", ecRead(["text", "selection", "window"])), op("input.text", {text: "X"}), st("doc", doc()),
       st("after", ecRead(["text", "selection", "pending"])), st("calls", copy()), st("scroll", copy("tl"))], undefined, {variant})
    F(B("EditContextManager.constructor.B9", "EditContextManager.constructor.B10", "EditorView.composing.B1", "EditorView.compositionStarted.B1",
        "applyDOMChangeInner.B6", "applyDefaultInsert.B11", "applyDefaultInsert.B3"), "T.compose",
      [L(), ...mount(d("ab"), [listener(), handler()], {anchor: 2 + q}), focus(),
       op("input.compose", {text: "x", start: 1, end: 1}), st("first", inRead(["composing", "compositionFirstChange"])), st("firstView", comp()),
       op("input.compose", {text: "xy", start: 2, end: 2}), st("second", inRead(["composing", "compositionFirstChange"])),
       op("input.text", {text: "xy"}), st("committed", inRead(["composing", "compositionFirstChange"])), st("committedView", comp()),
       st("doc", doc()), st("calls", copy())], undefined, {variant})
    // webtest-composition#28 with allowMultipleSelections on (input-q11): two cursors in one text node
    F(B("applyDefaultInsert.B5", "applyDefaultInsert.B6", "applyDefaultInsert.B8", "applyDefaultInsert.B7"), "T.composeSingleNode",
      [L(), ...mount(d("onetwo"), [listener(), op("ext.allowMultiple")], op("selection.make", {ranges: [[3 + q, 3 + q], [6 + q, 6 + q]], main: 0})), focus(),
       op("input.compose", {text: "X", start: 1, end: 1}), op("input.compose", {text: "XY", start: 2, end: 2}), op("input.text", {text: "XY"}),
       st("doc", doc()), st("selection", sel()), st("calls", copy())], undefined, {variant, note: "webtest-composition#28 (mirrors/cm6/view/test/webtest-composition.ts:368) with allowMultipleSelections"})
    F(B("applyDefaultInsert.B5", "applyDefaultInsert.B9", "applyDefaultInsert.B6"), "T.composeTwoLines",
      [L(), ...mount(d("one\ntwo"), [listener(), op("ext.allowMultiple")], op("selection.make", {ranges: [[3 + q, 3 + q], [7 + q, 7 + q]], main: 0})), focus(),
       op("input.compose", {text: "X", start: 1, end: 1}), op("input.compose", {text: "XY", start: 2, end: 2}), op("input.text", {text: "XY"}),
       st("doc", doc()), st("selection", sel()), st("calls", copy())], undefined, {variant})
    F(B("EditContextManager.constructor.B5"), "T.readOnly",
      [L(), ...mount(d("abc"), [listener(), handler(), op("ext.readOnly")], {anchor: 3 + q}), focus(),
       op("input.text", {text: "X"}), st("doc", doc()), st("context", ecRead(["text", "selection", "pending"])), st("calls", copy())], undefined, {variant})
  }
  F(B("EditorView.editable.B1"), "T.notEditable",
    [L(), st("comp", op("compartment.make")), ...mount("abc", [listener(), handler(), op("compartment.of", {comp: $("comp"), ext: op("ext.editable", {value: false})})], {anchor: 3}),
     focus(), st("attached", op("input.editContext", {view: V})), op("input.text", {text: "X"}), st("doc", doc()),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.editable", {value: true})})})), focus(),
     st("attachedAgain", op("input.editContext", {view: V})), op("input.text", {text: "Y"}), st("docAgain", doc()), st("calls", copy())],
    {attached: $("attached"), doc: $("doc"), attachedAgain: $("attachedAgain"), docAgain: $("docAgain"), calls: $("calls")})
  // the window: 3000 lines of 9 units (29999 units); the EditContext holds head - 10000 .. head + 10000
  for (const [variant, q, d] of VARIANTS) {
    const big = op("concat", {of: [d("x"), op("repeat", {text: "x", count: 8}), "\n", op("lines", {count: 2999, text: "xxxxxxxxx"})]})
    F(B("EditContextManager.constructor.B1", "EditContextManager.constructor.B5", "applyDefaultInsert.B2"), "T.windowAnchorBefore",
      [L(), ...mount(big, [listener()], {anchor: 2000 + q, head: 25000 + q}), focus(), st("before", ecRead(["window", "selection"])),
       op("input.text", {text: "Q"}), st("selection", sel()), st("calls", copy())], undefined, {variant, note: "selection 2000..25000: the anchor lies before the window"})
    F(B("EditContextManager.constructor.B1", "EditContextManager.constructor.B5", "applyDefaultInsert.B2"), "T.windowAnchorAfter",
      [L(), ...mount(big, [listener()], {anchor: 28000 + q, head: 5000 + q}), focus(), st("before", ecRead(["window", "selection"])),
       op("input.text", {text: "Q"}), st("selection", sel()), st("calls", copy())], undefined, {variant, note: "selection 28000..5000: the anchor lies after the window"})
  }

  // ======== E. events dispatched on the EditContext
  for (const [variant, q, d] of VARIANTS) {
    F(B("EditContextManager.constructor.B2", "sameSelPos.B1"), "E.noDiff",
      [L(), ...mount(d("abc"), [listener(), handler()], {anchor: 0}), tu(1 + q, 1 + q, "", 2 + q), lbl("-- same selection again"),
       tu(2 + q, 2 + q, "", 2 + q), lbl("-- reversed range"), tu(0, 0, "", 2 + q, 1 + q), st("calls", copy()), st("selection", sel())], undefined, {variant})
    F(B("EditContextManager.constructor.B9", "EditContextManager.constructor.B10", "EditorView.composing.B1", "applyDOMChangeInner.B6"), "E.compose",
      [L(), ...mount(d("abc"), [listener(), handler()], {anchor: 3 + q}), op("ec.event", {view: V, type: "compositionstart"}),
       st("started", inRead(["composing", "compositionFirstChange"])), tu(3 + q, 3 + q, "x", 4 + q), st("changed", inRead(["composing", "compositionFirstChange"])),
       tu(3 + q, 4 + q, "x", 4 + q), st("emptyUpdate", inRead(["composing", "compositionFirstChange"])),
       op("ec.event", {view: V, type: "compositionstart"}), st("startAgain", inRead(["composing", "compositionFirstChange"])), st("startAgainView", comp()),
       op("ec.event", {view: V, type: "compositionend"}), st("ended", inRead(["composing", "compositionFirstChange"])),
       op("ec.event", {view: V, type: "compositionend"}), st("endedAgain", inRead(["composing", "compositionFirstChange"])),
       tu(4 + q, 4 + q, "y", 5 + q), st("calls", copy())], undefined, {variant})
    // the period an Android keyboard puts in place of a double space (domobserver.ts:606-608)
    for (const [name, text, autocorrect] of [["off, '. '", ". ", null], ["off, '.'", ".", null], ["on, '. '", ". ", "on"]] as [string, string, string | null][])
      F(B("EditContextManager.constructor.B4"), "E.period",
        [L(), ...mount(d("ab "), [listener(), handler(), ...(autocorrect ? [op("ext.contentAttributes", {attrs: {autocorrect}})] : [])], {anchor: 3 + q}),
         st("autocorrect", op("view.attr", {view: V, name: "autocorrect"})), tu(2 + q, 3 + q, text, 2 + q + text.length), st("doc", doc()), st("calls", copy())],
        undefined, {variant, note: "autocorrect " + name})
    F(B("EditContextManager.constructor.B4"), "E.periodNotAtHead",
      [L(), ...mount(d("ab cd"), [listener(), handler()], {anchor: 5 + q}), tu(2 + q, 3 + q, ". ", 4 + q), st("doc", doc()), st("calls", copy())], undefined, {variant})
    // Android's key-like edits (domchange.ts:193-205), each with and without a keymap entry that takes the key
    const keyCase = (name: string, bs: string[], d0: string, selection: any, key: string | null, edit: any[]) =>
      F(B(...bs), "E.androidKey",
        [L(), ...mount(d(d0), [listener(), handler(), keyLog(), ...(key ? [op("ext.keymap", {log: $("log"), key, name: "keymap " + key, returns: true})] : [])], selection),
         tu(...(edit as [number, number, string, number])), st("doc", doc()), st("calls", copy())], undefined, {variant, note: name})
    keyCase("Enter taken", ["applyDOMChangeInner.B2"], "ab", {anchor: 2 + q}, "Enter", [2 + q, 2 + q, "\n", 3 + q])
    keyCase("Enter not taken", ["applyDOMChangeInner.B2"], "ab", {anchor: 2 + q}, null, [2 + q, 2 + q, "\n", 3 + q])
    keyCase("Enter after a space (GBoard)", ["applyDOMChangeInner.B2"], "ab ", {anchor: 3 + q}, "Enter", [2 + q, 3 + q, "\n", 3 + q])
    keyCase("two characters with a line break", ["applyDOMChangeInner.B2"], "ab", {anchor: 2 + q}, "Enter", [2 + q, 2 + q, "x\n", 4 + q])
    keyCase("Backspace taken", ["applyDOMChangeInner.B3"], "abc", {anchor: 3 + q}, "Backspace", [2 + q, 3 + q, "", 2 + q])
    keyCase("Backspace not taken", ["applyDOMChangeInner.B3"], "abc", {anchor: 3 + q}, null, [2 + q, 3 + q, "", 2 + q])
    keyCase("Backspace over a range and the character before it", ["applyDOMChangeInner.B3"], "abcd", {anchor: 2 + q, head: 3 + q}, "Backspace", [1 + q, 3 + q, "", 1 + q])
    keyCase("Delete taken", ["applyDOMChangeInner.B4"], "abc", {anchor: 1 + q}, "Delete", [1 + q, 2 + q, "", 1 + q])
    keyCase("a word deleted after the cursor (change.to > head, insert shorter: no key, lastKey is -1)", ["applyDOMChangeInner.B1", "applyDOMChangeInner.B3"], "abc def", {anchor: 4 + q}, "Backspace", [4 + q, 7 + q, "", 4 + q])
    // line breaks inside the update's text (domobserver.ts:605, domchange.ts:235-236)
    for (const [name, text, end, sep] of [["CRLF at the cursor", "x\r\ny", 7, null], ["CRLF, protocol cursor elsewhere", "x\r\ny", 3, null],
        ["lone CR at the cursor", "x\ry", 6, null], ["lone CR, protocol cursor elsewhere", "x\ry", 3, null], ["U+2028 at the cursor", "x y", 6, null],
        ["LF, separator CRLF", "x\ny", 6, "\r\n"], ["CRLF, separator CRLF", "x\r\ny", 7, "\r\n"]] as [string, string, number, string | null][])
      F(B("EditContextManager.constructor.B3", "applyDefaultInsert.B2", "applyDefaultInsert.B3", "applyDOMChangeInner.B7"), "E.lineBreaks",
        [L(), ...mount(d("abc"), [listener(), handler(), ...(sep ? [op("ext.lineSeparator", {sep})] : [])], {anchor: 3 + q}),
         tu(3 + q, 3 + q, text, end + q), st("lines", lineTexts()), st("calls", copy())], undefined, {variant, note: name})
    // repeated characters around the edit (findDiff's preferred position, domchange.ts:299-312)
    for (const [name, d0, cursor, edit] of [["insert, cursor 1", "aab", 1, [0, 3, "aaab", 2]], ["insert, cursor 2", "aab", 2, [0, 3, "aaab", 3]],
        ["delete, cursor 3", "aaab", 3, [0, 4, "aab", 2]], ["delete, cursor 1", "aaab", 1, [0, 4, "aab", 0]]] as [string, string, number, any[]][])
      F(B("EditContextManager.constructor.B1", "findDiff.B3", "findDiff.B4", "findDiff.B5"), "E.repeated",
        [L(), ...mount(d("x" + d0), [listener(), handler()], {anchor: cursor + 1 + q}),
         tu(edit[0] + 1 + q, edit[1] + 1 + q, edit[2], edit[3] + 1 + q), st("doc", doc()), st("calls", copy())], undefined, {variant, note: name + " (after a leading x)"})
    F(B("applyDefaultInsert.B4"), "E.selectionBeyond",
      [L(), ...mount(d("abcdef"), [listener()], {anchor: 6 + q}), tu(4 + q, 6 + q, "", 6 + q), st("selection", sel()), st("calls", copy())], undefined, {variant})
    // character bounds (domobserver.ts:629-638)
    F(B("EditContextManager.constructor.B6"), "E.bounds",
      [...mount(d("a\u{1F600}b\n\ncd"), [], {anchor: 0}), st("whole", op("ec.bounds", {view: V, start: 0, end: 8 + q})),
       st("empty", op("ec.bounds", {view: V, start: 5 + q, end: 5 + q})), st("fromLineBreak", op("ec.bounds", {view: V, start: 4 + q, end: 7 + q}))], undefined, {variant})
    F(B("EditContextManager.constructor.B6"), "E.boundsViewport",
      [...mount(op("concat", {of: [d("ab"), "\n", op("lines", {count: 1999, text: "ab"})]}), [], {anchor: 0}), st("viewport", op("view.viewport", {view: V})),
       st("acrossEdge", op("ec.bounds", {view: V, start: 102 + q, end: 112 + q})), st("outside", op("ec.bounds", {view: V, start: 600 + q, end: 603 + q}))],
      undefined, {variant, note: "2000 lines of 'ab' (3 units a line)"})
    // formats (domobserver.ts:639-655)
    F(B("EditContextManager.constructor.B7", "EditContextManager.constructor.B8", "setEditContextFormatting.B1"), "E.formats",
      [L(), st("errors", op("page.errors")), ...mount(d("abcdefgh"), [listener()], {anchor: 0}),
       op("ec.formats", {view: V, formats: [[0, 2 + q, "dashed", "thin"], [2 + q, 4 + q, "wavy", "thick"], [4 + q, 6 + q, "solid", "none"], [6 + q, 6 + q, "dotted", "thin"], [6 + q, 8 + q, "dotted", "thick"]]}),
       st("keywords", op("view.editContextFormatting", {view: V})), adv(20), st("drawn", op("view.styledText", {view: V})),
       op("ec.formats", {view: V, plain: true, formats: [[0, 2 + q, "Dashed", "Thick"], [2 + q, 4 + q, "Squiggle", "Thin"], [4 + q, 6 + q, "Solid", "thin"], [6 + q, 8 + q, "None", "thin"], [7 + q, 8 + q, "dotted", "None"]]}),
       st("capitalized", op("view.editContextFormatting", {view: V})),
       op("ec.formats", {view: V, formats: [[4 + q, 6 + q, "wavy", "thin"], [0, 2 + q, "wavy", "thin"]]}), st("afterUnsorted", op("view.editContextFormatting", {view: V})),
       op("ec.formats", {view: V, formats: []}), st("cleared", op("view.editContextFormatting", {view: V})), st("calls", copy())], undefined, {variant})
    F(B("EditContextManager.constructor.B11"), "E.selectionBounds",
      [L(), ...mount(d("abc\ndef"), [], {anchor: 0}), focus(), adv(20), op("ec.watch", {view: V, log: $("log")}),
       dispatch({selection: {anchor: 5 + q}}), adv(20), lbl("-- a range"), dispatch({selection: {anchor: 1, head: 6 + q}}), adv(20),
       lbl("-- no change"), op("view.update", {view: V}), adv(20), st("calls", copy())], undefined, {variant})
    // text classes in the update (findDiff by UTF-16 unit, domchange.ts:294-297)
    for (const [name, d0, cursor, edit] of [["a changed astral character", "a\u{1F600}b", 3, [1, 3, "\u{1F601}", 3]],
        ["a combining mark appended", "xe", 2, [1, 2, "é", 3]], ["a ZWJ sequence completed", "x\u{1F469}", 3, [1, 3, "\u{1F469}‍\u{1F4BB}", 6]],
        ["a regional-indicator pair completed", "x\u{1F1E7}", 3, [1, 3, "\u{1F1E7}\u{1F1F7}", 5]]] as [string, string, number, any[]][])
      F(B("findDiff.B6", "EditContextManager.constructor.B1", "EditContextManager.constructor.B3"), "E.textClasses",
        [L(), ...mount(d(d0), [listener(), handler()], {anchor: cursor + q}), tu(edit[0] + q, edit[1] + q, edit[2], edit[3] + q),
         st("doc", doc()), st("calls", copy())], undefined, {variant, note: name})
  }
  F(B("EditContextManager.handlers.B1"), "E.handlers",
    [L(), ...mount("abc", [listener()], {anchor: 3}), st("table", ecRead(["handlers"])), op("view.destroy", {view: V}),
     tu(3, 3, "x", 4), st("docAfterDestroy", doc()), st("calls", copy())], undefined, {variant: "ascii"})

  // ======== P. a change pending after the DOM path's compositionend (domchange.ts:278-279), linux
  for (const wait of [0, 49, 50])
    F(B("applyDefaultInsert.B11"), "P.pendingChange",
      [L(), ...mount("abc", [listener()], {anchor: 3}), op("event.fire", {view: V, type: "compositionstart", class: "CompositionEvent"}),
       op("page.appendMarker", {view: V, line: 0}), op("event.fire", {view: V, type: "compositionend", class: "CompositionEvent"}),
       st("pending", inRead(["composing", "compositionPendingChange", "compositionEndedAt"])), adv(wait), st("now", op("clock.now")),
       op("internal.applyChange", {view: V, from: 3, to: 3, lines: ["x"], sel: [4, 4]}),
       st("after", inRead(["compositionPendingChange"])), st("calls", copy())], undefined, {platform: "linux", note: wait + " ms after compositionend"})

  // ======== A. the announcement reset cleared by destroy (editorview.ts:912)
  F(B("EditorView.destroy.input.B1"), "A.destroy",
    [...mount("abc"), dispatch(rec({effects: op("list", {of: [op("effect.announce", {text: "one"})]})})), st("announced", op("view.announcer", {view: V})),
     op("view.destroy", {view: V}), adv(300), st("afterDestroy", op("view.announcer", {view: V}))], undefined, {platform: "linux"})

  // ======== G. gutter handlers: the line block at the element's middle (gutter.ts:353), chaining order (gutter.ts:466-468)
  for (const [variant, q, d] of VARIANTS) {
    F(B("GutterConfig.domEventHandlers.B1"), "G.joinedBlock",
      [L(), ...mount(d("one\ntwo\nthree\nfour"), [op("ext.gutterHandlers", {log: $("log"), name: "g", empty: true, map: {mousedown: true}}), op("ext.replace", {from: 2 + q, to: 6 + q})]),
       op("event.fire", {view: V, type: "mousedown", class: "MouseEvent", target: {selector: ".probe-gutter .cm-gutterElement:nth-child(1)"}, init: {bubbles: true, cancelable: true, button: 0}}),
       op("event.fire", {view: V, type: "mousedown", class: "MouseEvent", target: {selector: ".probe-gutter .cm-gutterElement:nth-child(2)"}, init: {bubbles: true, cancelable: true, button: 0}}),
       st("calls", copy())], undefined, {variant, note: "a replaced range over 2..6 joins lines 1 and 2 into one block (the first gutter element)"})
    F(B("GutterConfig.domEventHandlers.B1"), "G.tallBlocks",
      [L(), ...mount(d("one\ntwo\nthree"), [op("ext.gutterHandlers", {log: $("log"), name: "g", empty: true, map: {mousedown: true}}),
        op("ext.blockWidget", {at: 4 + q, name: "bw", height: 50}), op("ext.lineWrapping"), op("ext.theme", {spec: {"&": {width: "120px"}}})]),
       op("view.dispatch", {view: V, specs: [{changes: {from: 3 + q, insert: " and a line long enough to wrap in a narrow editor"}}]}), adv(50),
       op("event.fire", {view: V, type: "mousedown", class: "MouseEvent", target: {selector: ".probe-gutter .cm-gutterElement:nth-child(1)"}, init: {bubbles: true, cancelable: true, button: 0}}),
       op("event.fire", {view: V, type: "mousedown", class: "MouseEvent", target: {selector: ".probe-gutter .cm-gutterElement:nth-child(2)"}, init: {bubbles: true, cancelable: true, button: 0}}),
       op("event.fire", {view: V, type: "mousedown", class: "MouseEvent", target: {selector: ".probe-gutter .cm-gutterElement:nth-child(3)"}, init: {bubbles: true, cancelable: true, button: 0}}),
       st("calls", copy())], undefined, {variant, note: "a wrapped first line and a 50 px block widget before line 2"})
  }
  F(B("LineNumberConfig.domEventHandlers.B1"), "G.lineNumbers.precedence",
    [L(), ...mount("one\ntwo", [op("ext.lineNumbersHandlers", {log: $("log"), configs: [{name: "plain", map: {mousedown: false}}]}),
      op("ext.prec", {level: "high", ext: op("ext.lineNumbersHandlers", {log: $("log"), configs: [{name: "high", map: {mousedown: false}}]})})]),
     st("prevented", op("event.fire", {view: V, type: "mousedown", class: "MouseEvent", target: {selector: ".cm-lineNumbers .cm-gutterElement:nth-child(2)"}, init: {bubbles: true, cancelable: true, button: 0}})),
     st("calls", copy())], undefined, {platform: "linux"})
  F(B("LineNumberConfig.domEventHandlers.B1"), "G.lineNumbers.sameObject",
    [L(), ...mount("one\ntwo", [op("ext.lineNumbersHandlers", {log: $("log"), configs: [{name: "shared", map: {mousedown: false}}, {again: true}]})]),
     st("prevented", op("event.fire", {view: V, type: "mousedown", class: "MouseEvent", target: {selector: ".cm-lineNumbers .cm-gutterElement:nth-child(2)"}, init: {bubbles: true, cancelable: true, button: 0}})),
     st("calls", copy())], undefined, {platform: "linux"})

  // ======== R. rectangular selection over multi-code-point clusters (column.ts:13, :29)
  {
    const pil = (line: number, dx: number) => op("view.pointInLine", {view: V, line, dx})
    const ev = (line: number, c: number) => op("merge", {of: [pil(line, c * 8 + 1), op("let", {value: {altKey: true, button: 0}})]})
    const drag = (a: any, bb: any) => op("block", {steps: [st("s", op("rect.style", {view: V, event: a})), st("r", op("rect.get", {style: $("s"), event: bb}))], result: "r"})
    F(B("rectangleFor.B3", "getPos.B1"), "R.clusters",
      [...mount("a\u{1F469}‍\u{1F4BB}bcd\n\u{1F1E7}\u{1F1F7}xyz\nabcdef", [op("ext.rectangularSelection"), op("ext.allowMultiple")]),
       st("zwjToFlag", drag(ev(1, 1), ev(2, 3))), st("flagToPlain", drag(ev(2, 0), ev(3, 2))), st("acrossAll", drag(ev(1, 2), ev(3, 4)))],
      undefined, {platform: "linux", note: "a ZWJ sequence (woman, ZWJ, laptop: 5 units) and a regional-indicator pair (4 units)"})
  }
  // E.handlers' astral variant, appended last so that the ids above stay as first written (spec_check's text classes)
  F(B("EditContextManager.handlers.B1"), "E.handlers",
    [L(), ...mount(ASTRAL + "bc", [listener()], {anchor: 4}), st("table", ecRead(["handlers"])), op("view.destroy", {view: V}),
     tu(4, 4, "x", 5), st("docAfterDestroy", doc()), st("calls", copy())], undefined, {variant: "astral"})

  await Promise.all(dry)
  await b.close()
  if (n != COUNT) throw new Error("gen-s4-3: wrote " + n + " fixtures, COUNT says " + COUNT)
}
main().catch(e => { console.error(e); process.exit(1) })
