// Generator of chunk `input` (ferrum-view), run "what the design's readers found" (docs/parity/ferrum-view/cards/
// spec-auditor.md, the section of that name, items 2 to 5). It appends to docs/parity/ferrum-view/fixtures/input.jsonl after
// gen-fix-8.ts's F2172 (fixtureWriter(path, false), ids from F2173); oracle/cm6/order.json runs it last. Run from the
// repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-fix-9.ts
// With DRY=1 it prints each case's output and writes nothing (ONLY=<regular expression>: the cases whose name matches);
// with OUT=<file> it writes that file instead (a trial of tools/spec_mutants.py --fixtures).
// Each fixture is a program of interp.ts (its header documents every op), run in a page of tools/cm6/browser.ts of its
// `platform`, each program in a fresh document and realm. Every press is released in its program.
//
// Sections:
//   F. a primary press on the text while a field of the editor holds the focus (mirrors/cm6/view/src/input.ts:627-633,
//      handlers.mousedown): F.<where the field is>: in a panel, in an inline widget, or the focus on the scroller; the note
//      says what the content can take: "not editable" (no focus), "not editable, with a tabindex" and "editable" (the focus).
//      A letter is typed in the field before the press and after the release.
//   E. another state given while 'ka' is composed on an android page (mirrors/cm6/view/src/domobserver.ts:715-731,
//      EditContextManager.update, which setState does not call; editorview.ts:300-301, 357-384): E.shorter, E.equal, E.longer,
//      E.same and E.empty by the new document; E.phrases, an update that changes the facet `phrases`. Each stage is read as
//      gen-fix-6.ts's sections R, U, D and C read theirs, with the document and the errors that reached the page.
//   R. a spelling correction, a beforeinput of type insertReplacementText made by the program (input.ts:958, :965-975), on
//      android and on linux.
//   M. the measure asked for when an event finds nothing changed (domobserver.ts:412-413, DOMObserver.flush; called at
//      input.ts:184, :618, :789), seen by the height of the content after a style rule changed three lines.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an empty document (E.empty); an empty text (R "an empty text"); no event (M "no event");
//   single element / many: one cursor in every case: the window and the composition are the main range's alone; two steps of a
//     composition before the new state and two after it;
//   equal and duplicate elements: the same document given again (E.same); the same element focused again does not arise, a
//     press moves the focus to another one (F);
//   adjacent, overlapping, nested: the offsets of the word inside another word of the new document (E.equal, E.longer);
//   boundaries: documents shorter than, as long as and longer than the old one (E.*);
//   unsorted input: no case takes a list;
//   consumer and extreme values: a handler that takes the event, a filter that drops it, a read-only state, a view that is not
//     editable, both (R, M); key codes 9, 120 and 229 (M);
//   ASCII and astral: every case of F, E and R (U+1D400 before every position read); M has no position in its output. A BMP
//     character, a lone CR and U+2028 are one unit each, as an ASCII one, in every length read here; CRLF is gen-fix-5.ts's;
//   100 times the typical size: 29999 units (E.equal "a long document").
//
// Seed: none: every case is fixed (no draw from rng). Count: in the `COUNT` constant below, checked at the end.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = process.env.OUT ?? "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 2173
const DRY = !!process.env.DRY
const ONLY = process.env.ONLY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders (as in gen-fix-6.ts and gen-fix-8.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const L = () => st("log", op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const rec = (o: any) => op("record", {of: o})
const lbl = (text: string) => op("array.push", {of: $("log"), value: op("label", {text})})
const ASTRAL = "\u{1D400}"
const COUNT = 76

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engines: Record<string, any> = {}
  for (const p of ["android", "linux"]) engines[p] = await b.stamp(p as any)
  const write = DRY ? null : fixtureWriter(FIXTURES, !!process.env.OUT)
  let n = 0
  const dry: Promise<void>[] = []
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    if (!DRY) for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-fix-9: unknown behavior " + x)
    const platform = extra.platform ?? "linux"
    const input = {steps, out, case: name, ...extra, platform, engine: engines[platform]}
    const id = "F" + String(FIRST_ID + n).padStart(4, "0")
    n++
    if (DRY) { if (!ONLY || new RegExp(ONLY).test(name)) dry.push(b.run(encode(input), 60000).then((r: any) => console.log(id, name, extra.variant ?? "", "|", extra.note ?? "", "|", platform, r.ok ? "\n" + Object.entries(r.ok).map(([k, v]) => "   " + k + " " + JSON.stringify(v)).join("\n").replace(/17672256(\d{5})/g, (_m, d) => "t" + +d) : JSON.stringify(r)))) }
    else write!(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), id)
  }

  // ===== F. A press that takes the focus from a field of the editor
  const press = (type: string) => op("input.mouse", {type, x: 24, y: 15, clickCount: 1})
  const off = op("ext.editable", {value: false}), tab = op("ext.contentAttributes", {attrs: {tabindex: "0"}})
  for (const [where, selector] of [["panel", ".in-panel"], ["widget", ".in-w"], ["scroller", ".cm-scroller"]])
    for (const [note, ext] of [["not editable", [off]], ["not editable, with a tabindex", [off, tab]], ["editable", []]] as [string, any[]][])
      for (const [variant, first, q] of [["ascii", "h", 0], ["astral", ASTRAL, 1]] as [string, string, number][]) {
        const field = where != "scroller"
        const look = (as: string, value = field) => st(as, rec({active: op("page.active", {view: V}), hasFocus: op("view.hasFocus", {view: V}), ...(value ? {field: op("page.fieldValue", {selector})} : {})}))
        const steps = [L(), st("v", op("view.create", {doc: first + "ello world\nsecond line", extensions: [op("ext.updateListener", {log: $("log"), name: "L", show: ["selection", "userEvent", "focusChanged", "hasFocus"]}),
          ...(where == "panel" ? [op("ext.fieldPanel")] : where == "widget" ? [op("ext.widgets", {specs: [{from: 15 + q, name: "w", ignore: "all", field: true}]})] : []), ...ext]})), adv(100),
          op("page.focusSelector", {selector}), adv(50), ...(field ? [op("input.text", {text: "a"})] : []), look("before"),
          lbl("press"), press("mousePressed"), look("pressed"), lbl("release"), press("mouseReleased"), adv(50), look("released"),
          ...(field ? [lbl("a letter"), op("input.text", {text: "b"}), look("typed", note != "editable")] : []), st("doc", op("view.doc", {view: V}))]
        F(["view.handlers.mousedown.B7", "view.handlers.mousedown.B5"], "F." + where, steps,
          {before: $("before"), pressed: $("pressed"), released: $("released"), ...(field ? {typed: $("typed")} : {}), doc: $("doc"), log: $("log")}, {variant, note})
      }

  // ===== E. Another state given while a word is being composed (android)
  const compose = (text: string) => op("input.compose", {text, start: text.length, end: text.length})
  const SHORT = ["window", "text", "selection", "synced", "composing", "pending"], LONGF = ["window", "selection", "textLength", "textEnds", "synced", "composing", "pending"]
  const listener = () => op("ext.updateListener", {log: $("log"), name: "L", show: ["changes", "selection", "userEvent"]})
  const phrases = (p: any) => op("ext.phrases", {phrases: p})
  /** One program: the view over `doc`, its cursor at `sel`; 'ka' composed in two steps, `does` (another state), two more
   * steps, the word committed and a letter typed. Before the first step and after each: what the manager holds, whether the
   * platform's text is the document's, the state's selection, the document, its composing counter; and what reached the page's
   * error handler so far. The log: a label before each step, the calls on the EditContext and the updates. */
  const E = (behaviors: string[], name: string, doc: any, sel: number, [label, does]: [string, any], opt: any = {}) => {
    const {ext = [], long = false, ...extra} = opt
    const look = (as: string) => [st(as, rec({context: op("ec.read", {view: V, fields: long ? LONGF : SHORT}), selection: op("view.selection", {view: V}),
      ...(long ? {} : {doc: op("view.doc", {view: V})}), composing: op("view.composing", {view: V}), errors: op("copy", {of: $("errors")})}))]
    const stages: [string, any][] = [["compose k", compose("k")], ["compose ka", compose("ka")], [label, does], ["compose kan", compose("kan")], ["compose kanj", compose("kanj")],
      ["commit kanji", op("input.text", {text: "kanji"})], ["typed after", op("input.text", {text: "!"})]]
    const steps: any[] = [L(), st("comp", op("compartment.make")), st("v", op("view.create", {doc, selection: {anchor: sel, head: sel}, extensions: [listener(), ...ext]})), adv(100), st("errors", op("page.errors")),
      op("view.focus", {view: V}), op("ec.calls", {view: V, log: $("log")}), ...look("s0")], out: any = {start: $("s0")}
    stages.forEach(([l, d], i) => { steps.push(lbl(l), d, ...look("s" + (i + 1))); out[`${i + 1} ${l}`] = $("s" + (i + 1)) })
    F(behaviors, name, steps, {...out, log: $("log")}, {platform: "android", ...extra})
  }
  const EB = ["view.EditContextManager.update.B9"]
  for (const [variant, first, q] of [["ascii", "o", 0], ["astral", ASTRAL, 1]] as [string, string, number][]) {
    const doc = first + "ne two three", at = 7 + q  // 'ka' is composed after "one two": 15 + q units with it
    const given = (d: string) => op("view.setState", {view: V, doc: d, extensions: [listener()]})
    for (const [name, d] of [["E.shorter", "xy"], ["E.equal", first + "ld words here!"], ["E.longer", first + "ld words, and a good many more of them"], ["E.same", first + "ne twoka three"], ["E.empty", ""]])
      E(EB, name, doc, at, [`setState ${JSON.stringify(d)}`, given(d)], {variant})
    E(EB, "E.equal", op("doc.numbered", {count: 3000, pad: q ? `x${ASTRAL}y` : "abcd"}), 15000, ["setState: another long document", given(op("doc.numbered", {count: 3000, pad: "wxyz"}))], {variant, long: true, note: "a long document"})
    E(EB, "E.same", doc, at, ["setState: the same text, not editable", op("view.setState", {view: V, doc: first + "ne twoka three", extensions: [listener(), op("ext.editable", {value: false})]})], {variant, note: "not editable"})
    E(["view.EditContextManager.update.B10"], "E.phrases", doc, at, ["an update changes phrases", op("view.dispatch", {view: V, specs: [rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: phrases({Find: "Procurar"})})})]})],
      {variant, ext: [op("compartment.of", {comp: $("comp"), ext: phrases({Find: "Buscar"})})]})
    E(["view.EditContextManager.update.B10"], "E.phrases", doc, at, ["an update changes phrases and the text before the word", op("view.dispatch", {view: V, specs: [rec({changes: {from: 0, insert: "ZZ "}, effects: op("effect.reconfigure", {comp: $("comp"), ext: phrases({Find: "Procurar"})})})]})],
      {variant, note: "with a change", ext: [op("compartment.of", {comp: $("comp"), ext: phrases({Find: "Buscar"})})]})
  }

  // ===== R. A spelling correction: beforeinput of type insertReplacementText
  for (const platform of ["android", "linux"])
    for (const [variant, first, q] of [["ascii", "h", 0], ["astral", ASTRAL, 1]] as [string, string, number][]) {
      /** 'wrld' (or `range`) of "hello wrld" corrected to `text`; `pre`: a composition at the cursor, and `after` it its next step. */
      const R = (note: string, opt: any = {}) => {
        const {ext = [], text = "world", pre = 0, isComposing, more = []} = opt, k = pre + q
        const look = (as: string) => st(as, rec({doc: op("view.doc", {view: V}), selection: op("view.selection", {view: V}), composing: op("view.composing", {view: V}),
          ...(platform == "android" ? {context: op("ec.read", {view: V, fields: SHORT})} : {}), errors: op("copy", {of: $("errors")})}))
        const steps = [L(), st("v", op("view.create", {doc: first + "ello wrld", selection: {anchor: 5 + q, head: 5 + q}, extensions: [listener(),
          op("ext.inputHandler", {log: $("log"), name: "H", act: "pass"}), ...ext]})), adv(100), st("errors", op("page.errors")), op("view.focus", {view: V}), adv(50),
          ...(pre ? [compose("k"), compose("ka")] : []), look("before"), lbl("the correction"),
          st("prevented", op("event.fire", {view: V, type: "beforeinput", class: "InputEvent", init: rec({inputType: "insertReplacementText", bubbles: true, cancelable: true, ...(isComposing === undefined ? {} : {isComposing}),
            targetRanges: op("list", {of: [op("dom.textRange", {view: V, line: 0, start: 6 + k, end: 10 + k})]}), dataTransfer: op("clip.data", {data: {"text/plain": text}})})})),
          look("after"), ...more.flatMap(([l, e]: [string, any], i: number) => [lbl(l), e, look("m" + i)])]
        F(["view.applyDOMChangeInner.B10"], "R.correction", steps, {before: $("before"), prevented: $("prevented"), after: $("after"), ...Object.fromEntries(more.map(([l]: any, i: number) => [l, $("m" + i)])), log: $("log")}, {variant, note, platform})
      }
      R("editable")
      R("read-only", {ext: [op("ext.readOnly")]})
      R("an empty text", {text: ""})
      R("not editable", {ext: [off]})
      R("not editable and read-only", {ext: [off, op("ext.readOnly")]})
      if (platform == "android") for (const isComposing of [true, false])
        R(`while 'ka' is composed, isComposing ${isComposing}`, {pre: 2, isComposing, more: [["compose kan", compose("kan")], ["commit kan", op("input.text", {text: "kan"})]]})
    }

  // ===== M. The measure an event asks for when the browser changed nothing
  /** An editor of 200 px over 30 lines, its cursor at 3, with the focus; once it is at rest a style rule makes the lines two
   * to four 50 px high (the height of the content changes, not the scroller's, which alone is watched), the event of `does`
   * comes, then two frames: the view's height of its content before the rule, after it, after the event and after each frame,
   * and the log of the measures that ran (view.watchMeasures). */
  const M = (note: string, does: any[], opt: any = {}) => {
    const {ext = [], platforms = ["linux"], pre = []} = opt
    for (const platform of platforms) {
      const look = (as: string) => st(as, op("view.measured", {view: V}))
      F(["view.EditorView.input.B10"], "M.event", [L(), st("v", op("view.create", {doc: op("lines", {count: 30, text: "hello world"}), selection: {anchor: 3, head: 3},
        extensions: [op("ext.theme", {spec: {"&": {height: "200px"}, ".cm-scroller": {overflow: "auto"}}}), ...ext]})), adv(100), op("view.focus", {view: V}), ...pre, adv(300), op("input.mouse", {type: "mouseMoved", x: 790, y: 590, button: "none"}), adv(100),
        op("view.watchMeasures", {view: V, log: $("log")}), look("rest"), op("page.styleRule", {css: ".cm-line:nth-child(-n+4):nth-child(n+2) { height: 50px }"}), look("ruled"), ...does, look("event"),
        lbl("a frame"), adv(16), look("frame"), lbl("another"), adv(16), look("frame2"), ...(JSON.stringify(does).includes("mousePressed") ? [op("input.mouse", {type: "mouseReleased", x: 30, y: 15, clickCount: 1, button: opt.button ?? "left"})] : [])],
        {rest: $("rest"), ruled: $("ruled"), event: $("event"), frame: $("frame"), frame2: $("frame2"), log: $("log")}, {variant: "ascii", note, platform})
    }
  }
  const both = {platforms: ["linux", "android"]}, pressAt = (button = "left") => op("input.mouse", {type: "mousePressed", x: 30, y: 15, clickCount: 1, button})
  const takes = (type: string) => ({ext: [op("ext.handlers", {log: $("log"), kind: "handlers", map: {[type]: {name: "the application's handler", returns: true}}})]})
  const keyEvent = (key: string, keyCode: number) => op("event.fire", {view: V, type: "keydown", init: {bubbles: true, cancelable: true, key}, define: {keyCode}})
  const pasteEvent = op("event.fire", {view: V, type: "paste", class: "ClipboardEvent", init: rec({bubbles: true, cancelable: true, clipboardData: op("clip.data", {data: {"text/plain": "x"}})})})
  M("no event", [], both)
  M("a press at the cursor", [pressAt()], both)
  M("a press of the right button at the cursor", [pressAt("right")], {button: "right"})
  M("a press the application's handler takes", [pressAt()], takes("mousedown"))
  M("a key", [op("input.key", {key: "F9", code: "F9"})], both)
  M("a key the application's handler takes", [op("input.key", {key: "F9", code: "F9"})], takes("keydown"))
  M("a key of code 120, made by a program", [keyEvent("F9", 120)])
  M("a key of code 229", [keyEvent("Process", 229)])
  M("the Tab key while it moves the focus", [keyEvent("Tab", 9)], {pre: [op("view.setTabFocusMode", {view: V, to: true})]})
  M("a paste whose transaction a filter drops", [pasteEvent], {...both, ext: [op("ext.transactionFilter", {act: "drop"})]})
  M("a paste the application's handler takes", [pasteEvent], takes("paste"))
  M("a paste into a read-only state", [pasteEvent], {ext: [op("ext.readOnly")]})

  await Promise.all(dry)
  await b.close()
  if (n != COUNT && !DRY) throw new Error(`gen-fix-9: ${n} fixtures, COUNT says ${COUNT}`)
  console.log(n)
}
main().catch(e => { console.error(e); process.exit(1) })
