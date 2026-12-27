// S4 survivor generator of chunk `render` (ferrum-view), part 4 (docs/parity/ferrum-view/cards/spec-auditor.md "render
// part 4, survivors: docview.ts lines 61 to 150"): the cases that kill T8's surviving mutants of
// mirrors/cm6/view/src/docview.ts up to line 150 (raw/render-mutants.jsonl), each shown killed with
// `python3 tools/spec_mutants.py ferrum-view render --ids <id> --cut 30 --min-ms 60000 --write`.
//   Mut.composeTouchedSameText (row 363, docview.ts:76 `!update.selectionSet`): while a composition runs, a dispatch
//     from code that replaces the composition's first character by the same character touches the composition
//     (touchesComposition), so no composition is read and hasComposition becomes null, although the text node still
//     matches the document.
//   Mut.composeNewlineElsewhere (row 376, docview.ts:94 `!composition`): while a composition runs, a dispatch from code
//     that inserts a line break in another line reads the composition again (docview.ts:77), so the line count changes
//     with a composition and docview.ts:94 does not set forceSelection.
//   Mut.composeAtLineStart (row 388, docview.ts:104 `r.toA >= composition.range.toA`) and Mut.composeAtLineEnd (row
//     389, docview.ts:104 `r.fromA <= composition.range.fromA`): the first composition update at the start or at the end
//     of a line's text node: the DOM change starts at the composition's start, or ends at its end, without covering
//     it, so the composition's range is added to the changed ranges.
//   Mut.focusMovedDuringSync (row 418, docview.ts:144 `observer.selectionRange.focusNode != track.node`): the sync
//     moves the element of a widget whose <input> has focus into a new mark element; the browser fires blur synchronously and the widget's
//     handler calls view.focus(), which writes the DOM selection (and the observer's record of it) in the middle of the
//     sync; the focus node changed, so updateInner sets forceSelection on chrome and ios.
// It appends to docs/parity/ferrum-view/fixtures/render.jsonl after gen-mut-2.ts's F1000 (fixtureWriter(path, false),
// ids from F1001); oracle/cm6/order.json runs it after gen-mut-2.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/render/gen-mut-3.ts
// Each fixture is a program of interp.ts (its header documents every op; this generator's widget class "focusing" and op
// dom.focus are under "S4 survivors, render part 4"), run in the page of tools/cm6/browser.ts (linux, and ios and gecko for the
// platform arms of docview.ts:142, the flags read once at module load, mirrors/cm6/view/src/browser.ts), each program
// in a fresh document and realm.
//
// Seed: none: every case is fixed (no draw from rng). Variants: "ascii" and "astral" (the astral document puts a first
// line holding U+1D400 before the case's lines, moving every position by 3). Count: printed at the end of the run (14).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: none of these decisions turns on an empty document or range (a composition holds a character);
//   single element / many: one composition; one widget;
//   equal and duplicate elements: a replacement inserting the character it removes (Mut.composeTouchedSameText);
//   adjacent, overlapping, nested: a DOM change at the start and at the end of the composition's text node, inside it
//     (Mut.composeAtLineStart, Mut.composeAtLineEnd); a change in the line after the composition
//     (Mut.composeNewlineElsewhere);
//   boundaries: the composition at a line's start and at its end;
//   consumer and extreme values: a composition in progress, a focused view, a widget's handler calling view.focus
//     during the sync (Mut.focusMovedDuringSync);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the ascii and astral variants; the line breaks are crossed by
//     gen-2.ts (TB.lineBreaks.*), which no decision here turns on;
//   100 times the typical size: not applicable (the decisions read the composition's range and one focus node).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"

const FIXTURES = "docs/parity/ferrum-view/fixtures/render.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 1001
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "render") ITEM[r.id] = r.item_id }
/** "DocView.update.B1" -> "view.DocView.update.render.B1" */
const V = (...xs: string[]) => xs.map(x => { const i = x.lastIndexOf(".B"); return `view.${x.slice(0, i)}.render${x.slice(i)}` })

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const adv = (ms = 100) => op("clock.advance", {ms})
const take = (log: string) => op("log.take", {of: $(log)})
const rec = (o: any) => op("record", {of: o})
const vw = $("v")
const L = (as = "log") => st(as, op("list", {of: []}))
const dvo = (name: string, extra: any = {}) => op("docView." + name, {view: vw, ...extra})
const dispatch = (spec: any) => op("view.dispatch", {view: vw, spec})
const mount = (doc: any, extensions: any[] = []) => [st("v", op("view.mount", {doc, extensions})), adv()]
const A = "\u{1D400}"
const pre = (v: string) => v == "astral" ? A + "\n" : ""
const sh = (v: string) => (n: number) => v == "astral" ? n + 3 : n
const AA = ["ascii", "astral"]
/** What the view holds after a step: the text, the main selection, forceSelection and hasComposition, the calls the
 * spy logged since the last take. */
const after = () => rec({text: op("view.docText", {view: vw}), selection: op("view.mainSelection", {view: vw}), state: dvo("state"), calls: take("calls")})

type Case = {name: string, behaviors: string[], platforms?: string[], variants?: string[], steps: (v: string) => any[]}
export const cases: Case[] = []
const C = (c: Case) => cases.push(c)
const HIDDEN = ["v", "log", "calls", "fld"]
export const outOf = (steps: any[]) => Object.fromEntries(steps.filter(s => s && s.as && !HIDDEN.includes(s.as)).map(s => [s.as, $(s.as)]))

/** A focused view of "ab\ncd" (after the variant's first line) with the cursor at `cursor`, the docView spied by
 * `spy` ("spy": the redraws and updates; "spySelection": the forceSelection updateSelection reads). */
const focused = (v: string, cursor: number, spy: string) => [
  L(), L("calls"),
  ...mount(pre(v) + "ab\ncd"),
  op("view.focus", {view: vw}), dispatch({selection: {anchor: sh(v)(cursor)}}), adv(),
  dvo(spy, {log: $("calls")}),
]

// ---- docview.ts:76: a change touching the drawn composition reads none, even when the text node still matches the
// document (the replaced character is the same); hasComposition becomes null and only the old composition's range
// and the change are redrawn
C({name: "Mut.composeTouchedSameText", variants: AA, behaviors: V("DocView.update.B8", "DocView.update.B9"), steps: v => [
  ...focused(v, 1, "spy"),
  op("input.compose", {text: "x", start: 1, end: 1}),
  op("input.compose", {text: "xy", start: 2, end: 2}),
  st("composing", after()),
  dispatch({changes: {from: sh(v)(0), to: sh(v)(1), insert: "a"}}),
  st("afterDispatch", after()),
]})

// ---- docview.ts:94: the line count changes in an update that reads a composition (docview.ts:77): forceSelection is
// not set by docview.ts:94 (nor by docview.ts:144, the sync writing nothing next to the focus node)
C({name: "Mut.composeNewlineElsewhere", variants: AA, behaviors: V("DocView.update.B10", "DocView.update.B8"), steps: v => [
  ...focused(v, 1, "spySelection"),
  op("input.compose", {text: "x", start: 1, end: 1}),
  op("input.compose", {text: "xy", start: 2, end: 2}),
  st("composing", after()),
  dispatch({changes: {from: sh(v)(7), insert: "\n"}}),
  st("afterDispatch", after()),
]})

// ---- docview.ts:104: the first composition update at the start (the DOM change starts where the composition does)
// and at the end (it ends where the composition does) of the second line's text node: neither covers the
// composition's range, which is added to the changed ranges
for (const [name, cursor] of [["Mut.composeAtLineStart", 3], ["Mut.composeAtLineEnd", 5]] as [string, number][])
  C({name, variants: AA, behaviors: V("DocView.update.B9", "DocView.update.B8"), steps: v => [
    ...focused(v, cursor, "spy"),
    op("input.compose", {text: "x", start: 1, end: 1}),
    st("composing", after()),
  ]})

// ---- docview.ts:144: the sync moves the element of a widget whose <input> has focus (a mark added over the widget's
// line puts it inside the mark's element; observer.flush, as the selectionchange the focus causes would, has the
// observer read the DOM selection first), the browser fires blur on the input in the middle of the sync, and the
// widget's handler calls view.focus(), which writes the DOM selection and the observer's record of it; the focus node
// recorded before the sync is still in the content and nothing was written next to it, but it is no longer the
// observer's, so forceSelection is set on chrome (linux) and ios, and not on gecko (no track, docview.ts:142); the
// line count does not change, so docview.ts:94 sets nothing
C({name: "Mut.focusMovedDuringSync", platforms: ["linux", "ios", "gecko"], variants: AA, behaviors: V("DocView.updateInner.B8"), steps: v => {
  const p = sh(v)
  const widget = op("deco.range", {of: op("deco.widget", {widget: op("widget.make", {log: $("log"), cls: "focusing", name: "F"}), side: 1}), from: p(4)})
  const mark = op("deco.range", {of: op("deco.mark", {spec: {class: "m"}}), from: p(3), to: p(5)})
  return [
    L(), L("calls"),
    st("fld", op("decoField.make", {init: [widget]})),
    ...mount(pre(v) + "ab\ncd", [op("decoField.ext", {of: $("fld")})]),
    op("view.focus", {view: vw}), dispatch({selection: {anchor: p(1)}}), adv(),
    op("dom.focus", {of: op("view.find", {view: vw, selector: "input"})}),
    st("flushed", op("observer.flush", {view: vw})), adv(),
    st("inputFocused", rec({hasFocus: op("view.hasFocus", {view: vw}), state: dvo("state"), widgetCalls: take("log")})),
    dvo("spySelection", {log: $("calls")}),
    dispatch(rec({effects: op("decoField.set", {of: $("fld"), ranges: [widget, mark]})})),
    st("afterMark", after()),
    st("widgetCalls", take("log")),
    st("html", op("view.html", {view: vw})),
  ]
}})

export function inputs() {
  const built: {behaviors: string[], platform: string, input: any}[] = []
  for (const c of cases) for (const platform of c.platforms ?? ["linux"]) for (const v of c.variants ?? [""]) {
    const steps = c.steps(v)
    const input: any = {case: c.name, ...(v ? {variant: v} : {}), ...(platform != "linux" ? {platform} : {}), steps, out: outOf(steps)}
    built.push({behaviors: c.behaviors, platform, input})
  }
  return built
}

async function main() {
  const built = inputs()
  for (const f of built) for (const x of f.behaviors) if (!(x in ITEM)) throw new Error("gen-mut-3: unknown behavior " + x)
  const b = await openBrowser({crate: "ferrum-view", chunk: "render"})
  const engines: Record<string, any> = {}
  for (const pl of new Set(built.map(f => f.platform))) engines[pl] = await b.stamp(pl as any)
  const write = fixtureWriter(FIXTURES, false)
  built.forEach((f, n) => {
    const input = {...f.input, engine: engines[f.platform]}
    write(ITEM[f.behaviors[0]], f.behaviors, input, b.run(encode(input), 60000), "F" + String(FIRST_ID + n).padStart(4, "0"))
  })
  await b.close()
  console.log(`render gen-mut-3: ${built.length} fixtures, F${String(FIRST_ID).padStart(4, "0")} to F${String(FIRST_ID + built.length - 1).padStart(4, "0")}`)
}
if (process.argv[1] && fileURLToPath(import.meta.url) == process.argv[1]) main().catch(e => { console.error(e); process.exit(1) })
