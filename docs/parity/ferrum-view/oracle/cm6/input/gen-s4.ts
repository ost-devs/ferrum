// Generator of chunk `input` (ferrum-view), S4 matcher part 1 (docs/parity/ferrum-view/cards/spec-auditor.md "input
// matcher, part 1"): fixtures for the entries of docs/parity/ferrum-view/raw/input-blind.jsonl whose `cm6` lies in
// input.ts lines 1 to 335 and 871 to 1026, rectangular-selection.ts and dropcursor.ts that the S2 fixtures did not
// reach, and for the rows of those files that rested on a platform or page state the runner now sets (android, ios,
// safari, gecko; page.visualViewport). It appends to docs/parity/ferrum-view/fixtures/input.jsonl after gen-3.ts's
// F0824 (fixtureWriter(path, false), ids from F0825); oracle/cm6/order.json runs it after gen-3.ts. Run from the
// repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-s4.ts
// Each fixture is a program of interp.ts (its header documents every op; this part's ops are under "S4 part 1"), run
// in the page of tools/cm6/browser.ts (linux unless the input names another platform), each program in a fresh
// document and realm. The points of the trusted gesture (section R.trustedEdit) come from a run that is not recorded
// (`measure`): they are pixels of the input, not expected values.
//
// Seed: 20261228 (rng of @harness/lib; section RS draws its documents and points from it). Count: 79 fixtures,
// F0825 to F0903: DC (drop cursor) 12, R (rectangle) 15, RS (seeded rectangles over wrapped lines) 6, X (crosshair) 10,
// K (keydown under android, ios and the IME key) 13, S (constructor under safari and gecko) 2, C (composition under
// safari and android) 7, U (InputState.update with an EditContext) 1, O (iOS momentum scroll) 2, F (focus) 4, K2 (a held
// Android key with modifiers) 1, A (variant astral of C.editContext, X.pendingKeys android and ios,
// C.safariPendingKey, C.androidFlush and F.scrollRestore) 6.
// Variants: a case whose output holds positions runs in an ASCII document and in variant "astral", where U+1D400
// (two UTF-16 units) replaces a character of the text before the positions the case names, each position at or after
// it moved one unit right, so that it names the same character.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an empty key option of crosshairCursor ("" falls back to Alt), a transaction with no drop effect;
//   single element / many: one crosshairCursor and two, one effect of another type beside the drop effect;
//   equal and duplicate elements: crosshairCursor() twice (two plugins, one style string each);
//   adjacent, overlapping, nested: a drop position at a wrap point, next to a widget and inside a replaced range;
//   unsorted input: a rectangle dragged from the lower line upward over a wrapped line (RS);
//   boundaries: the Safari window at 99 and 100 ms after compositionend, the 50 ms iOS key timer at 49 and 50 ms, a
//     focus left and regained within the 10 ms check, scrollTop 0 at focus with a recorded position, the viewport's
//     edge for the drop cursor and the rectangle (a point 20000 px down in a 2000-line document);
//   consumer and extreme values: points far outside the editor (-500, 5000), keyCodes 93 and 224 for Meta, 229 for the
//     IME key, a key name outside the table ("Hyper", "alt");
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: variant "astral" for the cases with positions, Hebrew (a
//     right-to-left first line and a bidi line), a lone CR and a U+2028 in the rectangle's lines;
//   100 times the typical size: 2000-line documents for the scrolled drop cursor, the momentum scroll and the
//     rectangle's imprecise points.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const SEED = 20261228
const R = rng(SEED)
const FIRST_ID = 825
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const L = (as = "log") => st(as, op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const idle = () => op("input.mouse", {type: "mouseMoved", x: 790, y: 590, button: "none"})
const copy = (log = "log") => op("copy", {of: $(log)})
const rec = (o: any) => op("record", {of: o})
const lt = (v: any) => op("let", {value: v})
const item = (of: any, index: any) => op("item", {of, index})
const mount = (doc: any, extensions: any[] = [], selection?: any) =>
  [st("v", op("view.create", {doc, extensions, ...(selection !== undefined ? {selection} : {})})), adv(100)]
const read = (fields: string[]) => op("input.read", {view: V, fields})
const fire = (type: string, more: any = {}) => op("event.fire", {view: V, type, ...more})
const key = (type: string, keyCode: number, init: any = {}, define: any = {}) =>
  fire(type, {init: {bubbles: true, cancelable: true, ...init}, define: {keyCode, ...define}})
const comp = (type: string) => fire(type, {class: "CompositionEvent"})
const handlers = (map: any, kind = "handlers", log = "log") => op("ext.handlers", {log: $(log), kind, map})
const dispatch = (...specs: any[]) => op("view.dispatch", {view: V, specs})
const listener = (show: string[], log = "log") => op("ext.updateListener", {log: $(log), name: "L", show})
const style = (as: string) => st(as, op("view.contentStyle", {view: V}))
const xc = (k?: string) => op("ext.crosshairCursor", k === undefined ? {} : {key: k})
const tall = () => op("ext.theme", {spec: {"&": {height: "400px"}}})
const lines = (count: number, text: string) => op("lines", {count, text})
const scrollTo = (anchor: number) => dispatch({selection: {anchor}, scrollIntoView: true})
const ASTRAL = "\u{1D400}"

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engines: Record<string, any> = {}
  for (const p of ["linux", "mac", "android", "ios", "safari", "gecko"]) engines[p] = await b.stamp(p as any)
  const write = fixtureWriter(FIXTURES, false)
  let n = 0
  const B = (...xs: string[]) => xs.map(x => "view." + x)
  /** One fixture: a program of `steps` and the `out` template (absent: every variable a step names, but `v`, `log`,
   * `cell` and the effect types). */
  const F = (behaviors: string[], name: string, steps: any[], out?: any, extra: any = {}) => {
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-s4: unknown behavior " + x)
    if (out === undefined) out = Object.fromEntries(steps.filter(s => s && s.as && !["v", "log", "cell", "T", "O", "comp", "s"].includes(s.as)).map(s => [s.as, $(s.as)]))
    const input = {steps, out, case: name, ...extra, engine: engines[extra.platform ?? "linux"]}
    write(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), "F" + String(FIRST_ID + n).padStart(4, "0"))
    n++
  }
  const measure = async (steps: any[], out: any) => {
    const r: any = await b.run({steps, out})
    if (!r.ok) throw new Error("measure: " + JSON.stringify(r))
    return r.ok
  }

  // ======== DC. dropCursor (dropcursor.ts)
  const dpos = () => op("dropcursor.pos", {view: V})
  const del = () => op("dropcursor.element", {view: V})
  const drag = (type: string, more: any = {}) => fire(type, {class: "DragEvent", init: {bubbles: true, cancelable: true}, ...more})
  const dragAt = (x: number, y: number) => drag("dragover", {init: {bubbles: true, cancelable: true, clientX: x, clientY: y}})
  const at = (pos: any, dx = 1) => op("view.pointAt", {view: V, pos, dx})
  /** Mount with the drop cursor, catch the unexported setDropCursorPos type in T (one dragover at position 1). */
  const boot = (doc: string, ext: any[] = []) => [st("cell", op("object")),
    ...mount(doc, [op("ext.dropCursor"), op("ext.effectCatcher", {cell: $("cell")}), ...ext]), drag("dragover", {at: at(1)}),
    st("T", item($("cell"), "type"))]
  const setPos = (p: number) => dispatch(rec({effects: op("effect.of", {type: $("T"), value: p})}))
  /** Drop positions set by the effect, each read back with the element and the coordinates of both sides. */
  const sweep = (ps: number[], sides = false) => {
    const steps: any[] = [], out: any = {}
    for (const p of ps) {
      steps.push(setPos(p), adv(20), st("e" + p, del()), st("c" + p, op("view.coords", {view: V, pos: p})))
      if (sides) steps.push(st("m" + p, op("view.coords", {view: V, pos: p, side: -1})))
      out["at" + p] = sides ? {el: $("e" + p), side1: $("c" + p), sideMinus1: $("m" + p)} : {el: $("e" + p), coords: $("c" + p)}
    }
    return {steps, out}
  }
  for (const [variant, doc] of [["ascii", "abcdef"], ["astral", "a" + ASTRAL + "cdef"]]) {
    const q = variant == "astral" ? 1 : 0
    F(B("dropCursorPos.update.B2"), "DC.otherEffect",
      [st("O", op("effect.define")), ...boot(doc), st("start", dpos()),
       dispatch(rec({effects: op("effect.of", {type: $("O"), value: 1})})), st("otherOnly", dpos()),
       dispatch(rec({changes: {from: 0, insert: "Z"}, effects: op("effect.of", {type: $("O"), value: 1})})), st("otherWithChange", dpos()),
       dispatch(rec({effects: op("list", {of: [op("effect.of", {type: $("T"), value: 4 + q}), op("effect.of", {type: $("O"), value: 1})]})})), st("dropThenOther", dpos())],
      undefined, {variant})
  }
  for (const [variant, text] of [["ascii", "line x"], ["astral", ASTRAL + "ine x"]]) {
    const w = text.length + 1
    F(B("drawDropCursor.readPos.B2", "drawDropCursor.drawCursor.B2"), "DC.scrolled",
      [...mount(lines(2000, text), [tall(), op("ext.dropCursor")]), scrollTo(1000 * w), adv(50), idle(),
       st("pt", at(1000 * w + 2)), drag("dragover", {at: $("pt")}), adv(20), st("pos", dpos()), st("el", del()),
       st("coords", op("view.coords", {view: V, pos: $("pos")})), st("scroller", op("view.scrollerBox", {view: V}))],
      {pos: $("pos"), el: $("el"), coords: $("coords"), scroller: $("scroller")}, {variant})
  }
  {
    const words = "aaaa ".repeat(30)
    for (const [variant, doc, ps] of [["ascii", words, [0, 70, 75, 76, 150]], ["astral", ASTRAL + words.slice(1), [0, 71, 76, 77, 151]]] as [string, string, number[]][]) {
      const s = sweep(ps, true)
      F(B("drawDropCursor.readPos.B2", "drawDropCursor.drawCursor.B2"), "DC.wrap", [...boot(doc, [op("ext.lineWrapping")]), ...s.steps], s.out,
        {variant, note: "a 150-character line wrapped in three rows; 70 (71) is the first row's end"})
    }
  }
  {
    const s = sweep([0, 3, 4, 7, 8, 11, 15])
    F(B("drawDropCursor.readPos.B2", "drawDropCursor.drawCursor.B2"), "DC.bidi", [...boot("אבג abc\nabc אבג"), ...s.steps], s.out,
      {note: "a line starting with Hebrew and one ending with it, in a left-to-right editor"})
  }
  for (const [variant, doc, q] of [["ascii", "abcdefgh", 0], ["astral", "a" + ASTRAL + "cdefgh", 1]] as [string, string, number][]) {
    const s = sweep([2, 4, 5, 6].map(p => p + q))
    F(B("drawDropCursor.readPos.B2", "drawDropCursor.drawCursor.B2"), "DC.widgets",
      [...boot(doc, [op("ext.widgets", {specs: [{from: 2 + q, name: "w", ignore: "none"}, {from: 4 + q, to: 6 + q, name: "r", ignore: "none"}]})]), ...s.steps], s.out,
      {variant, note: "a widget (side 1) at 2 and a replaced range over 4..6"})
  }
  F(B("drawDropCursor.readPos.B2"), "DC.tall",
    [...boot("abc\ndef", [op("ext.theme", {spec: {".cm-line": {lineHeight: "40px"}}})]), setPos(5), adv(20), st("el", del()), st("coords", op("view.coords", {view: V, pos: 5}))],
    {el: $("el"), coords: $("coords")}, {note: "lines 40 px high"})
  for (const [variant, text] of [["ascii", "line x"], ["astral", ASTRAL + "ine x"]]) {
    const w = text.length + 1
    F(B("drawDropCursor.eventObservers.dragover.B1", "drawDropCursor.update.B1"), "DC.noText",
      [...mount(lines(2000, text), [op("ext.dropCursor"), op("ext.lineNumbers")]), drag("dragover", {at: at(w + 2)}), adv(20), st("onText", dpos()),
       st("gutters", op("page.rect", {selector: ".cm-gutters"})),
       dragAt(5, 30), st("overGutter", dpos()), dragAt(590, 10), st("pastLineEnd", dpos()), dragAt(100, -50), st("aboveEditor", dpos()),
       adv(20), st("elBefore", op("page.countIn", {selector: ".cm-dropCursor"})),
       dragAt(100, 20000), st("outsideViewport", dpos()), st("viewport", op("view.viewport", {view: V})), adv(20),
       st("elAfter", op("page.countIn", {selector: ".cm-dropCursor"}))],
      undefined, {variant})
  }

  // ======== R. rectangularSelection (rectangular-selection.ts)
  const RS = op("ext.rectangularSelection")
  const ALT = {altKey: true, button: 0}
  const pil = (line: number, dx: number) => op("view.pointInLine", {view: V, line, dx})
  const col = (line: number, c: number) => op("merge", {of: [pil(line, c * 8 + 1), lt(ALT)]})
  const evPos = (pos: any, dx = 1) => op("merge", {of: [at(pos, dx), lt(ALT)]})
  /** A point at clientX x on the row of position pos. */
  const evX = (pos: any, x: number) => rec({clientX: x, clientY: item(at(pos), "clientY"), altKey: true, button: 0})
  const raw = (x: number, y: number) => lt({clientX: x, clientY: y, ...ALT})
  const dragRect = (a: any, bb: any, multiple = false) => op("block", {steps: [st("s", op("rect.style", {view: V, event: a})),
    st("r", lt(null)), {...st("r", op("rect.get", {style: $("s"), event: bb, multiple})), if: $("s")}], result: "r"})
  for (const [variant, text] of [["ascii", "line x"], ["astral", ASTRAL + "ine x"]]) {
    F(B("rectangleSelectionStyle.B1", "rectangleSelectionStyle.get.B1", "getPos.B1"), "R.neverNull",
      [...mount(lines(2000, text), [RS, op("ext.lineNumbers")]),
       st("aboveLeft", dragRect(raw(-500, -500), raw(100, 10))), st("belowRight", dragRect(raw(5000, 5000), raw(5000, 5000))),
       st("overGutter", dragRect(raw(5, 30), raw(100, 10))), st("outsideViewport", dragRect(raw(100, 20000), raw(300, 20000))),
       st("viewport", op("view.viewport", {view: V}))],
      undefined, {variant, note: "points the imprecise posAtCoords resolves outside the text and outside the viewport"})
  }
  for (const [variant, doc] of [["ltr", "abcdef\nab\nabcdefgh"], ["rtl", "אבגדהו\nab\nabcdefgh"]]) {
    F(B("absoluteColumn.B1", "getPos.B1"), "R.rtlFirstLine",
      [...mount(doc, [RS]), st("ref", op("view.coords", {view: V, pos: 0})), st("charWidth", op("view.charWidth", {view: V})),
       st("lineEndAt47", dragRect(evX(8, 47), evX(11, 15))), st("lineEndAt79", dragRect(evX(8, 79), evX(11, 15)))],
      undefined, {variant, note: "the first point past the end of line 2 at clientX 47 and 79; the editor's text starts at x 6"})
  }
  {
    const doc = op("concat", {of: [lines(1000, "line x"), "\nab\nabcdefgh\n", lines(1000, "line x")]})
    F(B("absoluteColumn.B1", "getPos.B1"), "R.scrolledViewport",
      [...mount(doc, [RS, tall()]), scrollTo(7001), adv(50), idle(), st("viewport", op("view.viewport", {view: V})),
       st("ref", op("view.coords", {view: V, pos: item($("viewport"), 0)})),
       st("lineEndAt47", dragRect(evX(7000, 47), evX(7003, 15)))],
      undefined, {note: "line 1001 \"ab\" at 7000; the viewport starts far above it"})
  }
  F(B("absoluteColumn.B1", "getPos.B1"), "R.widgetAtStart",
    [...mount("abcdef\nab\nabcdefgh", [RS, op("ext.widgets", {specs: [{from: 0, name: "w", ignore: "none"}]})]), st("ref", op("view.coords", {view: V, pos: 0})),
     st("lineEndAt47", dragRect(evX(8, 47), evX(11, 15)))], undefined, {note: "a widget at 0, the viewport's first position"})
  for (const [variant, first, q] of [["ascii", "x".repeat(100), 0], ["astral", ASTRAL + "x".repeat(99), 1]] as [string, string, number][]) {
    F(B("getPos.B1", "rectangleFor.B3"), "R.wrap",
      [...mount(first + "\nabcdefgh\nabcdefgh", [RS, op("ext.lineWrapping")]), st("secondRow", op("view.coords", {view: V, pos: 90 + q})),
       st("fromSecondRow", dragRect(evPos(90 + q), col(3, 2))), st("fromLine3", dragRect(col(3, 2), evPos(90 + q)))],
      undefined, {variant, note: "a 100-character first line wrapped in two rows; the point at position 90, on the second row"})
  }
  for (const [variant, doc, q] of [["ascii", "abcdefgh\nabcdefgh\nabcdefgh", 0], ["astral", "a" + ASTRAL + "cdefgh\nabcdefgh\nabcdefgh", 1]] as [string, string, number][]) {
    F(B("getPos.B1", "rectangleFor.B3"), "R.replaced",
      [...mount(doc, [RS, op("ext.replace", {from: 1, to: 4 + q})]), st("fromAfterReplacement", dragRect(col(1, 3), col(3, 6))),
       st("fromInsideLine2", dragRect(col(2, 2), col(3, 6)))],
      undefined, {variant, note: "line 1's characters 1..4 replaced (hidden)"})
  }
  for (const [variant, doc] of [["loneCR", "abcdef\rabc de\nabcdef"], ["lf", "abcdef\nabc de\nabcdef"], ["astral", "a" + ASTRAL + "cdef\rabc de\nabcdef"]]) {
    F(B("rectangleFor.B3", "getPos.B1"), "R.lineEnds",
      [...mount(doc, [RS]), st("rect", dragRect(col(1, 1), col(3, 4))), st("lines", op("view.lineTexts", {view: V}))],
      undefined, {variant, note: "a lone CR between lines 1 and 2, a U+2028 inside line 2"})
  }
  {
    // a trusted Alt drag during which the document changes: MouseSelection.update calls the style's update, then
    // MouseSelection.select calls its get (input.ts:468, :480)
    for (const [variant, f] of [["ascii", (s: string) => s], ["astral", (s: string) => s.replace(/b/g, ASTRAL)]] as [string, (s: string) => string][]) {
      const doc = f("abcdef\nabcdef\nabcdef")
      const pts = await measure([...mount(doc, [RS]), st("a", pil(1, 17)), st("b", pil(3, 41))], {a: $("a"), b: $("b")})
      F(B("rectangleSelectionStyle.update.B1", "rectangleSelectionStyle.get.B1"), "R.trustedEdit",
        [...mount(doc, [RS, op("ext.allowMultiple")], {anchor: 1}),
         op("input.mouse", {type: "mousePressed", x: pts.a.clientX, y: pts.a.clientY, button: "left", clickCount: 1, modifiers: 1}),
         op("input.mouse", {type: "mouseMoved", x: pts.b.clientX, y: pts.b.clientY, button: "left", modifiers: 1}), adv(20),
         st("beforeEdit", op("view.selection", {view: V})),
         dispatch({changes: {from: 0, insert: "zz\n"}}), st("afterEdit", op("view.selection", {view: V})), adv(20),
         op("input.mouse", {type: "mouseMoved", x: pts.b.clientX + 1, y: pts.b.clientY, button: "left", modifiers: 1}), adv(20),
         op("input.mouse", {type: "mouseReleased", x: pts.b.clientX + 1, y: pts.b.clientY, button: "left", clickCount: 1, modifiers: 1}),
         st("afterMove", op("view.selection", {view: V})), st("doc", op("view.doc", {view: V}))],
        undefined, {variant, note: "press on line 1 column 2, drag to line 3 column 5, insert \"zz\\n\" at 0, move again"})
    }
  }
  // seeded: rectangles whose ends lie on wrapped rows of long lines
  for (let i = 0; i < 6; i++) {
    const nl = 2 + R.int(3), ls: string[] = []
    for (let j = 0; j < nl; j++) { let l = ""; const len = R.chance(0.5) ? 80 + R.int(60) : R.int(10); for (let k = 0; k < len; k++) l += R.pick(["a", "b", " ", ASTRAL, "\t"]); ls.push(l) }
    const doc = ls.join("\n"), starts: number[] = []
    let p = 0; for (const l of ls) { starts.push(p); p += l.length + 1 }
    const pa = Math.min(starts[R.int(nl)] + R.int(90), doc.length), pb = Math.min(starts[R.int(nl)] + R.int(90), doc.length)
    const fix = (x: number) => (x > 0 && x < doc.length && /[\udc00-\udfff]/.test(doc[x])) ? x + 1 : x
    F(B("getPos.B1", "rectangleFor.B3", "rectangleFor.B1"), "RS.wrapped",
      [...mount(doc, [RS, op("ext.lineWrapping"), op("ext.allowMultiple")]), st("rect", dragRect(evPos(fix(pa)), evPos(fix(pb)))),
       st("lines", op("view.lineTexts", {view: V}))], undefined, {seed: SEED, note: "seeded case " + i})
  }

  // ======== X. crosshairCursor (rectangular-selection.ts:89-133)
  const attrs = (as: string) => st(as, op("view.contentAttrsStyle", {view: V}))
  F(B("crosshairCursor.B7"), "X.twice",
    [...mount("ab", [xc(), xc()]), key("keydown", 18, {altKey: true}), style("down"), attrs("downAttrs"), key("keyup", 18), style("up"), attrs("upAttrs")])
  F(B("crosshairCursor.B7"), "X.altAndShift",
    [...mount("ab", [xc("Alt"), xc("Shift")]), key("keydown", 16, {shiftKey: true}), style("shift"), attrs("shiftAttrs"),
     key("keydown", 18, {altKey: true, shiftKey: true}), style("both"), attrs("bothAttrs"), key("keyup", 16, {altKey: true}), style("altOnly"), attrs("altOnlyAttrs")])
  for (const k of ["Hyper", "alt"])
    F(B("crosshairCursor.B8"), "X.unknownKey", [st("r", op("capture", {do: op("count", {of: xc(k)})}))], undefined, {note: "key " + JSON.stringify(k)})
  F(B("crosshairCursor.B8", "crosshairCursor.B1"), "X.emptyKey",
    [...mount("ab", [xc("")]), key("keydown", 18, {altKey: true}), style("altDown"), key("keyup", 18), key("keydown", 17, {ctrlKey: true}), style("ctrlDown")],
    undefined, {note: "key \"\" falls back to Alt"})
  F(B("crosshairCursor.B3", "crosshairCursor.B4"), "X.metaCodes",
    [...mount("ab", [xc("Meta")]), key("keydown", 93, {metaKey: true}), style("down93"), key("keyup", 93), style("up93"),
     key("keydown", 224, {metaKey: true}), style("down224"), key("keyup", 65, {metaKey: true}), style("otherUpFlag"), key("keyup", 224), style("up224")],
    undefined, {platform: "mac", note: "right Command (93) and Firefox's Meta (224) with metaKey"})
  for (const platform of ["android", "ios", "linux"])
    F(B("crosshairCursor.B6", ...(platform == "android" ? ["InputState.keydown.B5"] : platform == "ios" ? ["InputState.keydown.B6"] : [])), "X.pendingKeys",
      [L(), ...mount("ab", [xc("Control"), handlers({keydown: {name: "kd", show: ["keyCode", "mods", "synthetic", "at"]}}, "observers")]),
       key("keydown", 13, {key: "Enter", ctrlKey: true}), style("ctrlEnter"), key("keyup", 13, {key: "Enter"}), style("enterUp"),
       key("keydown", 68, {key: "d", ctrlKey: true}), style("ctrlD"), adv(60), style("after60ms"), st("keydowns", copy()),
       st("pending", read(["delayedAndroidKey", "pendingIOSKey", "lastKeyCode"]))], undefined,
      {platform, note: "under android the crosshair's view update for Ctrl-d drops the delayed Enter (mirrors/cm6/view/src/editorview.ts:284-286)"})
  F(B("crosshairCursor.B2", "InputState.handleEvent.B4"), "X.duringUpdate",
    [L(), st("T", op("effect.define")), ...mount("ab", [xc(), op("event.fireDuringUpdate", {when: $("T"), type: "keyup", log: $("log")})]),
     key("keydown", 18, {altKey: true}), style("down"), dispatch(rec({effects: op("effect.of", {type: $("T"), value: null})})), style("afterDispatch"),
     idle(), style("afterMicrotasks"), st("events", copy())])

  // ======== K. keydown under android and ios, the IME key (input.ts:161-184)
  const kd = {keydown: {name: "kd", show: ["keyCode", "mods", "synthetic", "at"]}, keyup: {name: "ku", show: ["keyCode", "synthetic"]}}
  for (const [name, code, k, more] of [["enter", 13, "Enter", {}], ["backspace", 8, "Backspace", {}], ["enterSynthetic", 13, "Enter", {synthetic: true}],
    ["a", 65, "a", {}]] as [string, number, string, any][])
    F(B("InputState.keydown.B5", "InputState.handleEvent.B3"), "K.android",
      [L(), ...mount("abc", [handlers(kd)]), key("keydown", code, {key: k}, more), st("atOnce", copy()), st("state", read(["delayedAndroidKey", "lastKeyCode", "lastKeyTime"])),
       adv(20), st("afterFrame", copy()), st("after", read(["delayedAndroidKey"])), st("doc", op("view.doc", {view: V}))],
      undefined, {platform: "android", note: name})
  for (const [name, code, k, init, more] of [["backspace", 8, "Backspace", {}, {}], ["delete", 46, "Delete", {}, {}], ["ctrlD", 68, "d", {ctrlKey: true}, {}],
    ["ctrlX", 88, "x", {ctrlKey: true}, {}], ["altEnter", 13, "Enter", {altKey: true}, {}], ["enterSynthetic", 13, "Enter", {}, {synthetic: true}],
    ["shiftEnterAutocapitalize", 13, "Enter", {shiftKey: true}, {}]] as [string, number, string, any, any][])
    F(B("InputState.keydown.B6", "InputState.handleEvent.B3"), "K.ios",
      [L(), ...mount("abc", [handlers(kd), ...(name == "shiftEnterAutocapitalize" ? [op("ext.contentAttributes", {attrs: {autocapitalize: "on"}})] : [])]),
       ...(name == "shiftEnterAutocapitalize" ? [op("page.visualViewport", {scale: 2}), st("visual", op("page.viewportRead"))] : []),
       key("keydown", code, {key: k, ...init}, more), st("atOnce", copy()), st("pending", read(["pendingIOSKey"])),
       adv(49), st("at49", copy()), adv(1), st("at50", copy()), st("after", read(["pendingIOSKey"]))],
      undefined, {platform: "ios", note: name})
  for (const code of [65, 229])
    F(B("InputState.keydown.B7"), "K.imeKey",
      [...mount("abc\ndef"), op("page.appendMarker", {view: V, line: 0}), key("keydown", code), st("markersAfterKey", op("page.countIn", {selector: ".probe-marker"})),
       adv(20), st("markersAfterFrame", op("page.countIn", {selector: ".probe-marker"}))],
      undefined, {note: "keyCode " + code + "; a node cm6 did not draw appended to line 1 just before"})

  // ======== S. the constructor's platform branches (input.ts:104-105)
  for (const platform of ["safari", "gecko"])
    F(B("InputState.constructor.B1"), "S.platform",
      [L(), ...mount("abc", [handlers({input: {name: "input"}}, "observers")]), fire("input"), st("log2", copy()), st("state", read(["notifiedFocused", "handlerTypes"]))],
      undefined, {platform})

  // ======== C. composition under safari and android (input.ts:239-241, :910, :928, :934-937)
  const kdu = {keydown: {name: "kd", show: ["keyCode", "synthetic"]}, keyup: {name: "ku", show: ["keyCode"]}}
  for (const [platform, gap, code] of [["safari", 99, 13], ["safari", 100, 13], ["linux", 99, 13], ["ios", 99, 65]] as [string, number, number][])
    F(B("InputState.ignoreDuringComposition.B3"), "C.safariPendingKey",
      [L(), ...mount("abc", [handlers(kdu)]), comp("compositionstart"), comp("compositionend"), st("afterEnd", read(["compositionPendingKey", "compositionEndedAt"])),
       adv(gap), key("keydown", code, {key: code == 13 ? "Enter" : "a"}), st("afterKey", read(["compositionPendingKey", "lastKeyCode"])),
       key("keyup", code, {key: code == 13 ? "Enter" : "a"}), st("events", copy())],
      undefined, {platform, note: gap + " ms after compositionend, keyCode " + code})
  F(B("observers.compositionstart.B1", "compositionEnd.B1"), "C.editContext",
    [...mount("ab\ncd", [], {anchor: 1, head: 4}), st("ec", read(["editContext"])), comp("compositionstart"),
     st("afterStart", read(["composing", "compositionFirstChange"])), st("docAfterStart", op("view.doc", {view: V})), comp("compositionupdate"),
     st("afterUpdate", read(["composing", "compositionFirstChange"])), comp("compositionend"),
     st("afterEnd", read(["composing", "compositionEndedAt", "compositionPendingKey", "compositionFirstChange"]))],
    undefined, {platform: "android"})
  for (const platform of ["android", "linux"])
    F(B("compositionEnd.B4", "compositionEnd.B2"), "C.androidFlush",
      [op("page.editContextOff"), ...mount("abc"), op("view.focus", {view: V}), st("ec", read(["editContext"])),
       op("input.compose", {text: "xy", start: 2, end: 2}), op("input.text", {text: "xy"}),
       st("afterCommit", read(["composing", "compositionPendingChange", "delayedFlush"])), st("doc", op("view.doc", {view: V})), adv(20),
       st("afterFrame", read(["delayedFlush"]))],
      undefined, {platform, note: "EditorView.EDIT_CONTEXT false, so that the DOM path runs under android"})

  // ======== U. InputState.update passes each update to the DOM observer (input.ts:252, domobserver.ts:477-483)
  F(B("InputState.update.B1"), "U.editContext",
    [st("comp", op("compartment.make")), ...mount("abc", [op("compartment.of", {comp: $("comp"), ext: op("ext.editable", {value: true})})]),
     st("start", op("input.editContext", {view: V})), dispatch({changes: {from: 0, insert: "X"}}), st("afterChange", op("input.editContext", {view: V})),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.editable", {value: false})})})), st("notEditable", op("input.editContext", {view: V})),
     dispatch({changes: {from: 4, insert: "Y"}}), st("changeWhileNotEditable", op("input.editContext", {view: V})),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.editable", {value: true})})})), st("editableAgain", op("input.editContext", {view: V}))],
    undefined, {platform: "android"})

  // ======== O. the iOS momentum scroll: the measure loop's scroll correction through offsetContentBy (editorview.ts:503-504)
  for (const platform of ["ios", "linux"])
    F(B("InputState.offsetContentBy.input.B1", "InputState.scheduleContentOffsetClear.input.B1", "InputState.clearContentOffset.input.B1"), "O.momentum",
      [st("comp", op("compartment.make")), ...mount(lines(2000, "line x"), [tall(), op("compartment.of", {comp: $("comp"), ext: []})]),
       scrollTo(7000), adv(50), idle(), st("scrolled", read(["lastIOSMomentumScroll", "lastScrollTop", "contentOffset"])), st("now", op("clock.now")),
       dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.theme", {spec: {".cm-line": {lineHeight: "30px"}}})})})), adv(20),
       st("offset", read(["contentOffset"])), st("page", op("page.scroll", {view: V})), st("scroller", op("view.scrollerBox", {view: V})), adv(299),
       st("at299", read(["contentOffset"])), adv(1), st("at300", read(["contentOffset"])), st("pageAfter", op("page.scroll", {view: V})),
       st("scrollerAfter", op("view.scrollerBox", {view: V}))],
      undefined, {platform, note: "scrolled to line 1001 (a scroll event), then every line made 30 px high within 100 ms"})

  // ======== F. focus (input.ts:882-901)
  F(B("observers.focus.B2"), "F.scrollRestore",
    [...mount(lines(2000, "line x"), [tall()]), scrollTo(7000), adv(50), idle(), st("recorded", read(["lastScrollTop", "lastScrollLeft"])),
     op("view.setScroll", {view: V, top: 0}), st("beforeFocus", op("view.scrollerBox", {view: V})), fire("focus", {class: "FocusEvent"}),
     st("afterFocus", op("view.scrollerBox", {view: V}))], undefined, {note: "scrollTop set to 0 with no scroll event between it and the focus event"})
  F(B("observers.focus.B2"), "F.scrollRestoreLeft",
    [...mount(op("concat", {of: [op("repeat", {text: "x", count: 300}), "\n", lines(10, "y")]}), [tall()]), op("view.setScroll", {view: V, left: 500}), adv(50), idle(),
     st("recorded", read(["lastScrollTop", "lastScrollLeft"])), op("view.setScroll", {view: V, left: 0}), fire("focus", {class: "FocusEvent"}),
     st("afterFocus", op("view.scrollerBox", {view: V}))], undefined, {note: "only a horizontal position recorded"})
  F(B("observers.focus.B2"), "F.noRestore",
    [...mount(lines(2000, "line x"), [tall()]), scrollTo(7000), adv(50), idle(), op("view.setScroll", {view: V, top: 300}),
     fire("focus", {class: "FocusEvent"}), st("afterFocus", op("view.scrollerBox", {view: V}))], undefined, {note: "scrollTop not 0 at the focus event"})
  F(B("updateForFocusChange.B1"), "F.blurRefocus",
    [L(), ...mount("abc", [listener(["tr", "focusChanged", "hasFocus"])]), op("view.focus", {view: V}), adv(20), st("focused", copy()),
     op("view.blur", {view: V}), op("view.focus", {view: V}), st("bothSync", copy()), idle(), adv(20), st("after20ms", copy())],
    undefined, {note: "blur and focus again within the 10 ms check"})

  // ======== K2. a held Android key is dispatched without its modifiers (input.ts:161-165, domobserver.ts:322)
  F(B("InputState.keydown.B5"), "K.androidCtrlEnter",
    [L(), ...mount("abc", [handlers(kd)]), key("keydown", 13, {key: "Enter", ctrlKey: true, shiftKey: true}), st("atOnce", copy()),
     st("state", read(["delayedAndroidKey"])), adv(20), st("afterFrame", copy()), st("doc", op("view.doc", {view: V}))],
    undefined, {platform: "android", note: "Ctrl-Shift-Enter held, then dispatched at the next frame"})

  // ======== A. variant "astral" of cases whose outputs hold numbers the text-classes check counts as positions
  F(B("observers.compositionstart.B1", "compositionEnd.B1"), "C.editContext",
    [...mount(ASTRAL + "b\ncd", [], {anchor: 2, head: 5}), st("ec", read(["editContext"])), comp("compositionstart"),
     st("afterStart", read(["composing", "compositionFirstChange"])), st("docAfterStart", op("view.doc", {view: V})), comp("compositionupdate"),
     st("afterUpdate", read(["composing", "compositionFirstChange"])), comp("compositionend"),
     st("afterEnd", read(["composing", "compositionEndedAt", "compositionPendingKey", "compositionFirstChange"]))],
    undefined, {platform: "android", variant: "astral"})
  for (const platform of ["android", "ios"])
    F(B("crosshairCursor.B6", platform == "android" ? "InputState.keydown.B5" : "InputState.keydown.B6"), "X.pendingKeys",
      [L(), ...mount(ASTRAL + "b", [xc("Control"), handlers({keydown: {name: "kd", show: ["keyCode", "mods", "synthetic", "at"]}}, "observers")]),
       key("keydown", 13, {key: "Enter", ctrlKey: true}), style("ctrlEnter"), key("keyup", 13, {key: "Enter"}), style("enterUp"),
       key("keydown", 68, {key: "d", ctrlKey: true}), style("ctrlD"), adv(60), style("after60ms"), st("keydowns", copy()),
       st("pending", read(["delayedAndroidKey", "pendingIOSKey", "lastKeyCode"]))], undefined, {platform, variant: "astral"})
  F(B("InputState.ignoreDuringComposition.B3"), "C.safariPendingKey",
    [L(), ...mount(ASTRAL + "bc", [handlers(kdu)]), comp("compositionstart"), comp("compositionend"), st("afterEnd", read(["compositionPendingKey", "compositionEndedAt"])),
     adv(99), key("keydown", 13, {key: "Enter"}), st("afterKey", read(["compositionPendingKey", "lastKeyCode"])),
     key("keyup", 13, {key: "Enter"}), st("events", copy())],
    undefined, {platform: "safari", variant: "astral", note: "99 ms after compositionend, keyCode 13"})
  F(B("compositionEnd.B4", "compositionEnd.B2"), "C.androidFlush",
    [op("page.editContextOff"), ...mount(ASTRAL + "bc"), op("view.focus", {view: V}), st("ec", read(["editContext"])),
     op("input.compose", {text: "xy", start: 2, end: 2}), op("input.text", {text: "xy"}),
     st("afterCommit", read(["composing", "compositionPendingChange", "delayedFlush"])), st("doc", op("view.doc", {view: V})), adv(20),
     st("afterFrame", read(["delayedFlush"]))],
    undefined, {platform: "android", variant: "astral", note: "EditorView.EDIT_CONTEXT false, so that the DOM path runs under android"})
  F(B("observers.focus.B2"), "F.scrollRestore",
    [...mount(lines(2000, "line " + ASTRAL), [tall()]), scrollTo(8000), adv(50), idle(), st("recorded", read(["lastScrollTop", "lastScrollLeft"])),
     op("view.setScroll", {view: V, top: 0}), st("beforeFocus", op("view.scrollerBox", {view: V})), fire("focus", {class: "FocusEvent"}),
     st("afterFocus", op("view.scrollerBox", {view: V}))], undefined, {variant: "astral", note: "line 1001 starts at 8000 (8 units a line)"})

  await b.close()
  if (n != 79) throw new Error("gen-s4: wrote " + n + " fixtures, the header says 79")
}
main().catch(e => { console.error(e); process.exit(1) })
