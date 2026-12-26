// S4 survivors generator of chunk `tooltip` (ferrum-view), part 2: the fixtures the survivor run "tooltip part 2,
// survivors: tooltip.ts lines 276 to 719" (docs/parity/ferrum-view/cards/spec-auditor.md) wrote to kill mutants of
// docs/parity/ferrum-view/raw/tooltip-mutants.jsonl that no earlier fixture told apart, in tooltipPlugin's writeMeasure
// (mirrors/cm6/view/src/tooltip.ts:326, :334), maybeMeasure (:384-386), setLeftStyle (:398) and HoverPlugin.startHover
// (:682-690):
//   W.* the write phase: a null anchor before a visible tooltip (tooltip.ts:326); a node holding a .cm-tooltip-arrow
//       child under a tooltip without `arrow` (tooltip.ts:334);
//   L.* setLeftStyle on a node whose left style a page script removed (tooltip.ts:397-398);
//   M.* maybeMeasure while the editor is scrolled out of the window and back, with a tooltip of clip false whose top a
//       page script sets while the plugin's recorded inView is false (tooltip.ts:384-386);
//   S.* startHover: a pointer 10 px into a tab on either side of it (tooltip.ts:687-690); a pointer 30 px left of a
//       line's text in a 40 px left padding (tooltip.ts:690); a pointer in Hebrew letters followed by digits, whose spans
//       bidiSpans lists in visual order (tooltip.ts:684); a pointer at the start of a range hidden by
//       a mark's display none, whose coordsAtPos is null (tooltip.ts:682).
// It appends to docs/parity/ferrum-view/fixtures/tooltip.jsonl after gen-mut.ts's last fixture (fixtureWriter(path,
// false), ids from the one after the file's last, F0441 in this run); oracle/cm6/order.json runs it after gen-mut.ts.
// Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/tooltip/gen-mut-2.ts
// (with DRY=1 it prints the outputs and writes nothing; with OUT=<file> it writes a fresh file there instead, the
// same ids, for a trial of tools/spec_mutants.py --fixtures). Each fixture is a program of interp.ts (its header
// documents every op; this run added tooltips.setLeft and ext.markAttributes, under "Ops of the S4 survivor run, part 2"), run in the page of
// tools/cm6/browser.ts, each program in a fresh document and realm, on the linux page; a page script's write is the
// harness op tooltips.setTop or tooltips.setLeft, and a between op (input.mouse outside the editor's text) lets the
// browser deliver the scroll event and the intersection reports. The pointer's x and y are data
// of the input, taken from cm6's coordsAtPos in runs of the same document this generator does not record (`measure`);
// each fixture's output repeats the rectangles it aimed at.
//
// Seed: none: every case is fixed (no draw from rng).
// Count: the cases below times their variants (the run prints the last id).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input, single element, many: one tooltip (W.arrowChild, L.*, M.*), two (W.nullAnchorFirst); a hover source
//     answering null (S.*: the calls are the result);
//   equal and duplicate elements, the same object reused: none (each tooltip has a create of its own);
//   adjacent, overlapping, nested: a pointer at a tab's either side (S.tab*); a .cm-tooltip-arrow child under a node
//     whose tooltip has no arrow (W.arrowChild); a left-to-right digits span nested in a right-to-left run (S.bidiDigits);
//     a pointer at the start of a hidden mark (S.hiddenText);
//   boundaries: a pointer 10 px into a tab 32 px wide, past the default character width of 8 (S.tab*); a pointer 30 px
//     left of a line's start (S.farLeft); a null anchor first in the list (W.nullAnchorFirst); the editor scrolled out
//     of the window and back (M.*);
//   consumer and extreme values: a left style removed by a page script (L.leftRemoved); clip false (M.*);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the ascii and astral (U+1D400 before the positions) variants;
//     Hebrew letters (S.bidiDigits);
//     line separators turn nothing in the code these cases reach (gen.ts's variants cover them);
//   100 times the typical size: a document of 300 lines with an anchor outside the viewport (W.nullAnchorFirst).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/tooltip.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const DRY = !!process.env.DRY
const OUT = process.env.OUT
const ONLY = process.env.ONLY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "tooltip") ITEM[r.id] = r.item_id }
let lastId = 0
for (const l of readFileSync(FIXTURES, "utf8").split("\n")) if (l.trim()) lastId = Math.max(lastId, +JSON.parse(l).id.slice(1))
const FIRST_ID = lastId + 1
const V = (...xs: string[]) => xs.map(x => "view." + x)

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const rec = (o: any) => op("record", {of: o})
const lst = (xs: any[]) => op("list", {of: xs})
class P {
  steps: any[] = []
  out: Record<string, any> = {}
  let(as: string, e: any) { this.steps.push({...e, as}); return $(as) }
  o(as: string, e: any) { const r = this.let(as, e); this.out[as] = r; return r }
  do(e: any) { this.steps.push(e) }
  adv(ms = 100) { this.do(op("clock.advance", {ms})) }
  move(x: number, y: number) { this.do(op("input.mouse", {type: "mouseMoved", x, y, button: "none"})) }
}
const V_ = $("v")
const box = (name: string, a: any = {}) => op("create.box", {name, ...a})
const tip = (pos: number, create: any, options?: any) => op("tooltip.make", {pos, create, ...(options ? {options} : {})})
const show = (t: any) => op("ext.showTooltip", {tooltip: t})
const theme = (spec: any) => op("ext.theme", {spec})
const styles = () => op("tooltips.styles", {view: V_})
const take = (log: string) => op("log.take", {of: $(log)})
const plugin = () => op("tooltipPlugin.state", {view: V_})
const coordsAt = (pos: number, side?: number) => op("view.coordsAtPos", {view: V_, pos, ...(side !== undefined ? {side} : {})})
const dispatch = (spec: any) => op("view.dispatch", {view: V_, spec})
function mount(p: P, doc: string, exts: any[]) { p.let("v", op("view.mount", {doc, extensions: exts})); p.adv() }

const ASTRAL = "\u{1D400}"
const DOC_P = "one two three\nfour five six\nseven eight\nnine"
const VARIANTS: Record<string, {pre: string, sh: number}> = {ascii: {pre: "", sh: 0}, astral: {pre: ASTRAL, sh: 2}}

type Ctx = {variant: string, pre: string, sh: number, measure: (steps: any[], out: any) => Promise<any>}
type Case = {name: string, behaviors: string[], note: string, build: (p: P, c: Ctx) => void | Promise<void>}
const cases: Case[] = []
const C = (c: Case) => cases.push(c)
/** Rectangles of positions in a run of its own (not recorded): the pointer's coordinates are data of the input. */
async function rects(c: Ctx, doc: string, exts: any[], ps: number[]) {
  const steps: any[] = [{...op("view.mount", {doc, extensions: exts}), as: "v"}, op("clock.advance", {ms: 100})]
  const out: any = {}
  ps.forEach((x, i) => { steps.push({...coordsAt(x), as: "r" + i}); out["r" + i] = $("r" + i) })
  const r = await c.measure(steps, out)
  return ps.map((_, i) => r["r" + i])
}

// ===================================================================== W: the write phase (tooltip.ts:326, :334)
C({name: "W.nullAnchorFirst", behaviors: V("tooltipPlugin.writeMeasure.B1", "tooltipPlugin.readMeasure.B2"),
  note: "a document of 300 lines; tooltip A anchored at the start of line 280 (outside the viewport: coordsAtPos null), first in the list, and tooltip B at line 1: A is hidden and B placed",
  build: (p, c) => {
    const lines: string[] = []
    for (let i = 1; i <= 300; i++) lines.push((i == 1 || i == 280 ? c.pre : "") + "line " + i)
    const doc = lines.join("\n"), far = doc.indexOf(c.pre + "line 280")
    p.let("log", lst([])); p.let("errors", lst([])); p.let("list", op("tooltipList.make"))
    p.let("A", tip(far, box("A", {width: 60, height: 20, log: $("log"), methods: ["positioned"]})))
    p.let("B", tip(2 + c.sh, box("B", {width: 60, height: 20, log: $("log"), methods: ["positioned"]})))
    mount(p, doc, [op("tooltipList.ext", {of: $("list")}), op("ext.exceptionSink", {log: $("errors")})])
    p.do(dispatch(rec({effects: op("tooltipList.effect", {of: $("list"), tooltips: lst([$("A"), $("B")])})}))); p.adv()
    p.o("anchorA", coordsAt(far)); p.o("anchorB", coordsAt(2 + c.sh))
    p.o("styles", styles()); p.o("log", take("log")); p.o("errors", take("errors"))
  }})
C({name: "W.arrowChild", behaviors: V("Tooltip.arrow.B1"),
  note: "a tooltip without `arrow` whose node holds a div.cm-tooltip-arrow child it built itself: no arrow height, no 14 px shift, the child's left style not written",
  build: (p, c) => {
    p.let("t", tip(5 + c.sh, box("t", {width: 60, height: 20, arrowChild: true})))
    mount(p, c.pre + DOC_P, [show($("t"))])
    p.o("anchor", coordsAt(5 + c.sh)); p.o("styles", styles())
    p.o("arrowRect", op("tooltips.arrowRect", {view: V_, index: 0}))
  }})

// ===================================================================== L: setLeftStyle on a left style that does not parse (tooltip.ts:397-398)
C({name: "L.leftRemoved", behaviors: V("setLeftStyle.B1"),
  note: "a placed tooltip whose left style a page script removes (\"\"); repositionTooltips with the anchor unchanged writes the left again",
  build: (p, c) => {
    p.let("t", tip(5 + c.sh, box("t", {width: 60, height: 20})))
    mount(p, c.pre + DOC_P, [show($("t"))])
    p.o("anchor", coordsAt(5 + c.sh)); p.o("placed", styles())
    p.do(op("tooltips.setLeft", {view: V_, index: 0, left: ""})); p.o("removed", styles())
    p.do(op("repositionTooltips", {view: V_})); p.adv()
    p.o("after", styles())
  }})

// ===================================================================== M: maybeMeasure out of the window (tooltip.ts:384-386)
C({name: "M.awayAndBack", behaviors: V("tooltipPlugin.maybeMeasure.B3", "tooltipPlugin.maybeMeasure.B2"),
  note: "a page 3000 px taller than the window; a tooltip of clip false at line 1; the window scrolled to 1000 (the editor out of the window: the write places the node at -976px, then the intersection report's maybeMeasure hides it); a page script sets the node's top to 50px; repositionTooltips; the window scrolled back to 10 (the view is in view, the plugin's recorded inView stays false); repositionTooltips, read before and after the next frame",
  build: (p, c) => {
    p.let("log", lst([]))
    p.do(op("page.spacer", {height: 3000}))
    p.let("t", tip(5 + c.sh, box("t", {width: 100, height: 20, log: $("log"), methods: ["positioned"]}), {clip: false}))
    mount(p, c.pre + DOC_P, [show($("t"))])
    p.o("placed", styles()); p.o("p0", plugin()); p.o("l0", take("log"))
    p.do(op("page.scroll", {y: 1000})); p.move(700, 500)
    p.adv(16); p.o("written", styles()); p.o("p1", plugin()); p.o("l1", take("log"))
    p.adv(100); p.o("away", styles()); p.o("p2", plugin()); p.o("l2", take("log"))
    p.do(op("tooltips.setTop", {view: V_, index: 0, top: 50})); p.move(700, 502)
    p.do(op("repositionTooltips", {view: V_})); p.o("repositionAway", styles()); p.o("p3", plugin())
    p.adv(100); p.o("l3", take("log"))
    p.do(op("page.scroll", {y: 10})); p.move(700, 501)
    p.adv(30); p.o("back", styles()); p.o("p4", plugin()); p.o("m4", op("view.metrics", {view: V_})); p.o("l4", take("log"))
    p.do(op("repositionTooltips", {view: V_})); p.o("repositionBack", styles()); p.o("p5", plugin())
    p.adv(30); p.o("replaced", styles()); p.o("p6", plugin()); p.o("l6", take("log"))
  }})

// ===================================================================== S: startHover's checks (tooltip.ts:682-690)
function hoverBase(p: P, doc: string, exts: any[] = []) {
  p.let("calls", lst([]))
  p.let("src", op("source.make", {calls: $("calls"), answer: "value", value: null}))
  p.let("ext", op("ext.hoverTooltip", {source: $("src"), options: {hoverTime: 10}}))
  mount(p, doc, [$("ext"), ...exts])
}
const TAB_DOC = (pre: string) => pre + "one\n\tab cd"
for (const [name, side] of [["S.tabAfter", 1], ["S.tabBefore", -1]] as const)
  C({name, behaviors: V("HoverPlugin.startHover.B6", "HoverPlugin.startHover.B5", "HoverPlugin.startHover.B7"),
    note: side > 0
      ? "line 2 is a tab then 'ab cd': the pointer 10 px right of the tab's start (side 1 at the line's start), within the tab's width (32 px) and past the default character width (8 px)"
      : "line 2 is a tab then 'ab cd': the pointer 10 px left of the tab's end (side -1 after the tab), within the tab's width (32 px) and past the default character width (8 px)",
    build: async (p, c) => {
      const doc = TAB_DOC(c.pre), start = 4 + c.sh, end = 5 + c.sh
      const [a, b] = await rects(c, doc, [], [start, end])
      if (!(b.left - a.left > 20)) throw new Error(`${name}: the tab is ${b.left - a.left} px wide`)
      const x = side > 0 ? a.left + 10 : b.left - 10, y = Math.round((a.top + a.bottom) / 2)
      hoverBase(p, doc)
      p.o("tabStart", coordsAt(start)); p.o("tabEnd", coordsAt(end))
      p.o("tabChar", op("view.coordsForChar", {view: V_, pos: start}))
      p.o("pos", op("view.posAtCoords", {view: V_, x, y}))
      p.move(x, y); p.adv(30); p.o("calls", take("calls"))
    }})
C({name: "S.farLeft", behaviors: V("HoverPlugin.startHover.B6", "HoverPlugin.startHover.B3"),
  note: "lines with a 40 px left padding: the pointer 30 px left of line 1's start, over the line's padding (side -1 at the line's start): no call",
  build: async (p, c) => {
    const doc = c.pre + DOC_P, exts = [theme({".cm-line": {paddingLeft: "40px"}})]
    const [a] = await rects(c, doc, exts, [0])
    const x = a.left - 30, y = Math.round((a.top + a.bottom) / 2)
    hoverBase(p, doc, exts)
    p.o("lineStart", coordsAt(0))
    p.o("pos", op("view.posAtCoords", {view: V_, x, y}))
    p.move(x, y); p.adv(30); p.o("calls", take("calls"))
  }})
C({name: "S.bidiDigits", behaviors: V("HoverPlugin.startHover.B5", "HoverPlugin.startHover.B7"),
  note: "line 1 holds Hebrew letters then a space and digits (the digits a left-to-right span listed before the right-to-left one in bidiSpans' visual order); the pointer 2 px right of the boundary after the first Hebrew letter: the span containing the position is the right-to-left one, and the side is -1",
  build: async (p, c) => {
    const doc = c.pre + "\u05D0\u05D1\u05D2 123\nsecond", at = 1 + c.sh
    const [a] = await rects(c, doc, [], [at])
    const x = Math.round(a.left) + 2, y = Math.round((a.top + a.bottom) / 2)
    hoverBase(p, doc)
    p.o("aimed", coordsAt(at))
    p.o("spans", op("view.bidiSpans", {view: V_, line: 1}))
    p.o("pos", op("view.posAtCoords", {view: V_, x, y}))
    p.move(x, y); p.adv(30); p.o("calls", take("calls"))
  }})
C({name: "S.hiddenText", behaviors: V("HoverPlugin.startHover.B4", "HoverPlugin.startHover.B3"),
  note: "a mark decoration with style display: none over ' two' (3..7 in the ascii variant); the pointer 1 px left of the boundary after 'one': posAtCoords answers 3, coordsAtPos(3) is null (its side-1 text lies in the hidden mark), and startHover stops",
  build: async (p, c) => {
    const doc = c.pre + DOC_P, at = 3 + c.sh, exts = [op("ext.markAttributes", {from: at, to: at + 4, attrs: {style: "display: none"}})]
    const [a] = await rects(c, doc, [], [at])
    const x = Math.round(a.left) - 1, y = Math.round((a.top + a.bottom) / 2)
    hoverBase(p, doc, exts)
    p.o("aimed", coordsAt(at)); p.o("aimedBefore", coordsAt(at, -1))
    p.o("pos", op("view.posAtCoords", {view: V_, x, y}))
    p.move(x, y); p.adv(30); p.o("calls", take("calls"))
  }})

async function main() {
  const errors: string[] = []
  const b = await openBrowser({crate: "ferrum-view", chunk: "tooltip"})
  const engine = await b.stamp("linux")
  const measure = async (steps: any[], out: any) => {
    const r: any = await b.run(encode({steps, out, engine}))
    if (!r || !("ok" in r)) throw new Error(`gen-mut-2: measure failed: ${JSON.stringify(r)}`)
    return r.ok
  }
  const built: {item: string, behaviors: string[], input: any}[] = []
  for (const cs of cases) {
    if (ONLY && !cs.name.startsWith(ONLY)) continue
    for (const [v, {pre, sh}] of Object.entries(VARIANTS)) {
      const p = new P()
      await cs.build(p, {variant: v, pre, sh, measure})
      for (const id of cs.behaviors) if (!ITEM[id]) errors.push(`${cs.name}: no behavior ${id}`)
      const input: any = {case: cs.name + "." + v, note: cs.note, steps: p.steps, out: p.out}
      built.push({item: ITEM[cs.behaviors[0]], behaviors: cs.behaviors, input: encode({engine, ...input})})
    }
  }
  if (errors.length && !DRY) throw new Error(errors.join("\n"))
  let n = FIRST_ID
  if (DRY) {
    const outs = built.map(f => b.run(f.input))
    for (let i = 0; i < built.length; i++) console.log(`F${String(n++).padStart(4, "0")}`, built[i].input.case, JSON.stringify(await outs[i]))
  } else {
    const write = fixtureWriter(OUT ?? FIXTURES, !!OUT)
    for (const f of built) write(f.item, f.behaviors, f.input, b.run(f.input), `F${String(n++).padStart(4, "0")}`)
    console.log("last id", `F${String(n - 1).padStart(4, "0")}`)
  }
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
