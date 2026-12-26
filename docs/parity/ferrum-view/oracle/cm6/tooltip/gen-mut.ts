// S4 survivors generator of chunk `tooltip` (ferrum-view), part 1: the fixtures the survivor run "tooltip part 1,
// survivors: tooltip.ts to line 275" (docs/parity/ferrum-view/cards/spec-auditor.md) wrote to kill mutants of
// docs/parity/ferrum-view/raw/tooltip-mutants.jsonl that no earlier fixture told apart, in tooltipPlugin's constructor
// (the ResizeObserver removal callback, mirrors/cm6/view/src/tooltip.ts:175), measureSoon (:209), update (:218) and
// destroy (:263-264), and the contrast of a fully visible node for the IntersectionObserver callback (:181):
//   U.* the manager's removal callback with and without ResizeObserver (tooltip.ts:175);
//   I.* an intersection report of a fully visible node (ratio 1), which schedules no measure (tooltip.ts:181);
//   M.* two window resizes 30 ms apart while a measureSoon timer is pending (tooltip.ts:209);
//   N.* re-observing the tooltip nodes after a list change and not after other updates (tooltip.ts:218);
//   D.* the observers after the plugin is destroyed while the view lives (tooltip.ts:263-264).
// It appends to docs/parity/ferrum-view/fixtures/tooltip.jsonl after gen-fix.ts's F0424 (fixtureWriter(path, false),
// ids from the one after the file's last); oracle/cm6/order.json runs it after gen-fix.ts. Run from the repository
// root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/tooltip/gen-mut.ts
// (with DRY=1 it prints the outputs and writes nothing). Each fixture is a program of interp.ts (its header documents
// every op; this run added none), run in the page of tools/cm6/browser.ts, each program in a fresh document and realm,
// on the linux page. A between op (input.mouse, a move outside the editor's text at 700, 500) lets the browser deliver
// what ResizeObserver, IntersectionObserver and the window's resize event report (gen-s4.ts, cases O.* and R.*); the
// runner's clock then decides when measureSoon's 50 ms timer and the next animation frame run.
//
// Seed: none: every case is fixed (no draw from rng).
// Count: U 2, I 1, M 1, N 2, D 2 cases, each times the ascii and astral variants (16 fixtures).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input, single element, many: an empty tooltip list made non-empty (N.newNode); one tooltip (I, M, D); two
//     tooltips of which one is removed (U.*);
//   equal and duplicate elements, the same object reused: none (each tooltip has a create of its own);
//   adjacent, overlapping, nested: none (the tooltips sit on different lines and do not overlap);
//   boundaries: an intersection ratio of exactly 1 (I.fullyVisible) against one below 1 (N.*, a 700 px tall node in a
//     600 px window); a second resize 30 ms into the 50 ms timer (M.twoResizes); the plugin destroyed with its view
//     alive (D.*);
//   consumer and extreme values: a browser without ResizeObserver or IntersectionObserver (page.removeGlobal, as
//     gen-s4.ts's O.* cases);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the ascii and astral (U+1D400 at the start of the anchors'
//     lines, the anchors after it shifted by 2) variants; line separators turn nothing in the code these cases reach
//     (gen.ts's variants cover them);
//   100 times the typical size: none (the branches turn on observer reports and timers, not on the document's size).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/tooltip.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const DRY = !!process.env.DRY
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
  /** A between op outside the editor's text: the browser delivers observer reports and the resize event. */
  turn() { this.do(op("input.mouse", {type: "mouseMoved", x: 700, y: 500, button: "none"})) }
  resize(width: number, height: number) { this.do(op("page.resize", {width, height})); this.turn() }
}
const V_ = $("v")
const box = (name: string, a: any = {}) => op("create.box", {name, ...a})
const tip = (pos: number, create: any, options?: any) => op("tooltip.make", {pos, create, ...(options ? {options} : {})})
const show = (t: any) => op("ext.showTooltip", {tooltip: t})
const styles = () => op("tooltips.styles", {view: V_})
const take = (log: string) => op("log.take", {of: $(log)})
const plugin = () => op("tooltipPlugin.state", {view: V_})
const dispatch = (spec: any) => op("view.dispatch", {view: V_, spec})
const setList = (tips: any[]) => dispatch(rec({effects: op("tooltipList.effect", {of: $("list"), tooltips: lst(tips)})}))
function mount(p: P, doc: string, exts: any[]) { p.let("v", op("view.mount", {doc, extensions: exts})); p.adv() }

const ASTRAL = "\u{1D400}"
/** DOC_P of gen.ts with `pre` at the start of lines 1 and 3 (the anchors' lines). */
const docP = (pre: string) => pre + "one two three\nfour five six\n" + pre + "seven eight\nnine"
/** The variants: the text inserted before the anchors on their lines, and the shift it gives the anchors (the second
 * anchor, on line 3, is shifted by both insertions). */
const VARIANTS: Record<string, {pre: string, sh1: number, sh3: number}> = {
  ascii: {pre: "", sh1: 0, sh3: 0}, astral: {pre: ASTRAL, sh1: 2, sh3: 4}}

type Ctx = {pre: string, a: number, b: number}
type Case = {name: string, behaviors: string[], note: string, build: (p: P, c: Ctx) => void}
const cases: Case[] = []
const C = (c: Case) => cases.push(c)

// ===================================================================== U: the manager's removal callback (tooltip.ts:174-177)
C({name: "U.noResizeObserver", behaviors: V("tooltipPlugin.constructor.B2", "TooltipViewManager.update.B6"),
  note: "window.ResizeObserver undefined before the view is built; tooltip A is dropped from the list: its node is removed with no error and B stays",
  build: (p, c) => {
    p.do(op("page.removeGlobal", {name: "ResizeObserver"}))
    p.let("log", lst([])); p.let("errors", lst([])); p.let("list", op("tooltipList.make"))
    p.let("A", tip(c.a, box("A", {width: 60, height: 20, log: $("log"), methods: ["positioned", "destroy"]})))
    p.let("B", tip(c.b, box("B", {width: 60, height: 20, log: $("log"), methods: ["positioned", "destroy"]})))
    mount(p, docP(c.pre), [op("tooltipList.ext", {of: $("list")}), op("ext.exceptionSink", {log: $("errors")})])
    p.do(setList([$("A"), $("B")])); p.adv()
    p.o("before", styles()); p.o("log0", take("log"))
    p.do(setList([$("B")])); p.adv()
    p.o("after", styles()); p.o("log1", take("log")); p.o("errors", take("errors")); p.o("plugin", plugin())
  }})
C({name: "U.removedUnobserved", behaviors: V("tooltipPlugin.constructor.B2", "tooltipPlugin.measureSoon.B1"),
  note: "window.IntersectionObserver undefined before the view is built; tooltip A is dropped from the list: the list change measures once, and the removed node, no longer observed, schedules no measure when the browser next reports sizes",
  build: (p, c) => {
    p.do(op("page.removeGlobal", {name: "IntersectionObserver"}))
    p.let("log", lst([])); p.let("list", op("tooltipList.make"))
    p.let("A", tip(c.a, box("A", {width: 60, height: 20, log: $("log"), methods: ["positioned"]})))
    p.let("B", tip(c.b, box("B", {width: 60, height: 20, log: $("log"), methods: ["positioned"]})))
    mount(p, docP(c.pre), [op("tooltipList.ext", {of: $("list")})])
    p.do(setList([$("A"), $("B")])); p.adv()
    p.turn(); p.adv(); p.o("log0", take("log"))
    p.do(setList([$("B")])); p.adv(); p.o("log1", take("log"))
    p.turn(); p.adv(49); p.o("log49", take("log"))
    p.adv(17); p.o("log66", take("log"))
    p.adv(100); p.o("log166", take("log")); p.o("after", styles())
  }})

// ===================================================================== I: an intersection report at ratio 1 (tooltip.ts:180-181)
C({name: "I.fullyVisible", behaviors: V("tooltipPlugin.constructor.B3", "tooltipPlugin.measureSoon.B1"),
  note: "window.ResizeObserver undefined before the view is built; a 20 px tooltip placed inside the window before the browser first reports its visibility: the report (ratio 1) schedules no measure",
  build: (p, c) => {
    p.do(op("page.removeGlobal", {name: "ResizeObserver"}))
    p.let("log", lst([]))
    p.let("t", tip(c.a, box("t", {width: 60, height: 20, log: $("log"), methods: ["positioned"]})))
    mount(p, docP(c.pre), [show($("t"))])
    p.o("placed", styles()); p.o("log0", take("log"))
    p.turn(); p.adv(49); p.o("log49", take("log"))
    p.adv(17); p.o("log66", take("log"))
    p.adv(100); p.o("log166", take("log"))
  }})

// ===================================================================== M: measureSoon's one pending timer (tooltip.ts:209)
C({name: "M.twoResizes", behaviors: V("tooltipPlugin.measureSoon.B1", "tooltipPlugin.constructor.B2"),
  note: "both observers undefined before the view is built; the window resized at t 100 (to 800 by 500) and again at t 130 (to 800 by 450): one timer, due at t 150, and one measure, with the second window's space",
  build: (p, c) => {
    p.do(op("page.removeGlobal", {name: "ResizeObserver"})); p.do(op("page.removeGlobal", {name: "IntersectionObserver"}))
    p.let("log", lst([]))
    p.let("t", tip(c.a, box("t", {width: 60, height: 20, log: $("log"), methods: ["positioned"]})))
    mount(p, docP(c.pre), [show($("t"))])
    p.o("log0", take("log")); p.o("t0", op("clock.now"))
    p.resize(800, 500); p.o("t1", op("clock.now"))
    p.adv(30); p.o("log30", take("log"))
    p.resize(800, 450)
    p.adv(36); p.o("log66", take("log"))
    p.adv(34); p.o("log100", take("log"))
    p.adv(100); p.o("log200", take("log"))
  }})

// ===================================================================== N: re-observing after a list change (tooltip.ts:218)
C({name: "N.newNode", behaviors: V("tooltipPlugin.update.B2", "tooltipPlugin.constructor.B3", "tooltipPlugin.measureSoon.B1"),
  note: "window.ResizeObserver undefined before the view is built; the list starts empty and then holds a 700 px tall tooltip (resize false), partly outside the 600 px window: the list change measures once and observes the new node, whose report (ratio below 1) schedules one more measure 50 ms later",
  build: (p, c) => {
    p.do(op("page.removeGlobal", {name: "ResizeObserver"}))
    p.let("log", lst([])); p.let("list", op("tooltipList.make"))
    p.let("t", tip(c.a, box("t", {width: 100, height: 700, log: $("log"), methods: ["positioned"], resize: false})))
    mount(p, docP(c.pre), [op("tooltipList.ext", {of: $("list")})])
    p.turn(); p.adv()
    p.do(setList([$("t")])); p.adv(); p.o("log0", take("log"))
    p.turn(); p.adv(49); p.o("log49", take("log"))
    p.adv(17); p.o("log66", take("log"))
    p.adv(100); p.o("log166", take("log")); p.o("placed", styles())
  }})
C({name: "N.sameList", behaviors: V("tooltipPlugin.update.B2", "tooltipPlugin.constructor.B3"),
  note: "window.ResizeObserver undefined before the view is built; a 700 px tall tooltip (resize false) partly outside the window, re-measured once after its first report; then a selection change (the list unchanged) does not re-observe the node, and no report or measure follows",
  build: (p, c) => {
    p.do(op("page.removeGlobal", {name: "ResizeObserver"}))
    p.let("log", lst([]))
    p.let("t", tip(c.a, box("t", {width: 100, height: 700, log: $("log"), methods: ["positioned"], resize: false})))
    mount(p, docP(c.pre), [show($("t"))])
    p.turn(); p.adv(); p.o("log0", take("log"))
    p.do(dispatch({selection: {anchor: c.b}})); p.adv(); p.o("log1", take("log"))
    p.turn(); p.adv(49); p.o("log49", take("log"))
    p.adv(17); p.o("log66", take("log"))
    p.adv(100); p.o("log166", take("log"))
  }})

// ===================================================================== D: destroy with the view alive (tooltip.ts:263-264)
for (const [name, removed, what] of [["D.resizeObserver", "IntersectionObserver", "ResizeObserver"],
  ["D.intersectionObserver", "ResizeObserver", "IntersectionObserver"]] as const)
  C({name, behaviors: V("tooltipPlugin.destroy.B2", "tooltipPlugin.destroy.B1"),
    note: `window.${removed} undefined before the view is built; the compartment holding the tooltip is reconfigured to nothing, which destroys the tooltip plugin while the view lives: the ${what} is disconnected, so the removed node's report schedules no measure and positioned is not called again`,
    build: (p, c) => {
      p.do(op("page.removeGlobal", {name: removed}))
      p.let("log", lst([])); p.let("comp", op("compartment.make"))
      p.let("t", tip(c.a, box("t", {width: 60, height: 20, log: $("log"), methods: ["positioned", "destroy"]})))
      mount(p, docP(c.pre), [op("compartment.of", {comp: $("comp"), ext: show($("t"))})])
      p.turn(); p.adv(); p.o("log0", take("log"))
      p.do(dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: lst([])})})))
      p.o("logDestroy", take("log")); p.o("plugin", plugin())
      p.turn(); p.adv(49); p.o("log49", take("log"))
      p.adv(17); p.o("log66", take("log"))
      p.adv(100); p.o("log166", take("log"))
    }})

async function main() {
  const errors: string[] = []
  const b = await openBrowser({crate: "ferrum-view", chunk: "tooltip"})
  const engine = await b.stamp("linux")
  const built: {item: string, behaviors: string[], input: any}[] = []
  for (const cs of cases) {
    if (ONLY && !cs.name.startsWith(ONLY)) continue
    for (const [v, {pre, sh1, sh3}] of Object.entries(VARIANTS)) {
      const p = new P()
      cs.build(p, {pre, a: 5 + sh1, b: 33 + sh3})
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
    const write = fixtureWriter(FIXTURES, false)
    for (const f of built) write(f.item, f.behaviors, f.input, b.run(f.input), `F${String(n++).padStart(4, "0")}`)
    console.log("last id", `F${String(n - 1).padStart(4, "0")}`)
  }
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
