// S4 survivors generator of chunk `tooltip` (ferrum-view), part 3: the fixtures the survivor run "tooltip part 3,
// survivors: tooltip.ts lines 720 to 900" (docs/parity/ferrum-view/cards/spec-auditor.md) wrote to kill mutants of
// docs/parity/ferrum-view/raw/tooltip-mutants.jsonl that no earlier fixture told apart, in HoverPlugin's tooltip
// getter, mousemove, mouseleave and watchTooltipLeave (mirrors/cm6/view/src/tooltip.ts:720-756), isInTooltip
// (:779-780), isOverRange (:786-788), hoverTooltip's field (:853) and activateHover (:890-892):
//   P.* the pointer over the editor: the tooltip plugin crashed (no host view) while a request is pending and a
//       tooltip is shown (tooltip.ts:720-721, :728); a second move before the hover timer fires (tooltip.ts:726);
//       a plugin whose field is empty while another hoverTooltip's tooltip is shown in the shared host
//       (tooltip.ts:728-729); a point tooltip at the document's end with the pointer below the text (tooltip.ts:730);
//   L.* the pointer leaving the editor: with the tooltip plugin crashed (tooltip.ts:744); with the field empty
//       (tooltip.ts:742); leaving a tooltip shown in a configured parent after activateHover locked the value, and
//       with two hoverTooltip extensions of which one was closed (tooltip.ts:756);
//   I.* the pointer left of, and below, the host tooltip's box (tooltip.ts:779-780);
//   R.* a range tooltip with the pointer in the editor's padding left of, right of and above the scroll element
//       (tooltip.ts:786), and before the range's start (tooltip.ts:788);
//   A.* activateHover: with until, through a mapping (tooltip.ts:853); with a tooltip option whose plugin is not in
//       the view (tooltip.ts:890); without until, then a pointer move (tooltip.ts:892).
// It appends to docs/parity/ferrum-view/fixtures/tooltip.jsonl after gen-mut-2.ts's last fixture (fixtureWriter(path,
// false), ids from the one after the file's last, F0459 in this run); oracle/cm6/order.json runs it after gen-mut-2.ts.
// Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/tooltip/gen-mut-3.ts
// (with DRY=1 it prints the outputs and writes nothing; with OUT=<file> it writes a fresh file there instead, the
// same ids, for a trial of tools/spec_mutants.py --fixtures; ONLY=<prefix> keeps the cases whose name starts with it,
// for DRY runs only). Each fixture is a program of interp.ts (its header documents every op; this run added
// page.errors, under "Ops of the S4 survivor run, part 3"), run in the page of tools/cm6/browser.ts, each program in a
// fresh document and realm, on the linux page. The pointer's x and y are data of the input, taken from cm6's
// coordsAtPos, docGeometry, metrics and the host's rectangle in runs of the same document this generator does not
// record (`measure`); each fixture's output repeats the rectangles it aimed at.
//
// Seed: none: every case is fixed (no draw from rng).
// Count: the cases below times their variants (the run prints the last id).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input, single element, many: an empty field (L.leaveEmpty, P.otherHost's second extension); one tooltip
//     (most cases); two hoverTooltip extensions (P.otherHost, L.watchOneClosed); a source answering null (P.rearm);
//   equal and duplicate elements, the same object reused: none (each source builds new tooltips);
//   adjacent, overlapping, nested: a pending request beside a shown tooltip (P.crashedPending); one host holding two
//     extensions' tooltips (L.watchOneClosed);
//   boundaries: a pointer below the document's last line (P.pointAtEnd); a pointer 20 px outside the host's box on one
//     side and inside on the others (I.*); a pointer 10 px outside the scroll element (R.pad*); a pointer one word
//     before a range's start (R.beforeRange); a second move 50 ms into a 100 ms hover time (P.rearm);
//   consumer and extreme values: the tooltip plugin crashed by a create that throws (P.crashedPending,
//     L.crashedLeave); a configured parent (L.watch*); activateHover's tooltip option naming an extension not in the
//     view (A.foreignTooltip);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the ascii and astral (U+1D400 before the positions) variants;
//     line separators turn nothing in the code these cases reach (gen.ts's variants cover them);
//   100 times the typical size: none (the code these cases reach reads one tooltip and one pointer position).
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
const take = (log: string) => op("log.take", {of: $(log)})
const coordsAt = (pos: number, side?: number) => op("view.coordsAtPos", {view: V_, pos, ...(side !== undefined ? {side} : {})})
const active = (ext = "ext") => op("hover.active", {view: V_, ext: $(ext)})
const mid = (r: any) => Math.round((r.top + r.bottom) / 2)
function mount(p: P, doc: string, exts: any[]) { p.let("v", op("view.mount", {doc, extensions: exts})); p.adv() }
/** A hoverTooltip extension `ext` of a source `src` recording its calls in `calls` (names suffixed by `sfx`). */
function hover(p: P, src: any, options: any = {hoverTime: 10}, sfx = "") {
  p.let("calls" + sfx, lst([]))
  p.let("src" + sfx, op("source.make", {calls: $("calls" + sfx), ...src}))
  return p.let("ext" + sfx, op("ext.hoverTooltip", {source: $("src" + sfx), options}))
}

const ASTRAL = "\u{1D400}"
const DOC_P = "one two three\nfour five six\nseven eight\nnine"
const DOC_H = "hello world\nsecond line here\nthird"
const VARIANTS: Record<string, {pre: string, sh: number}> = {ascii: {pre: "", sh: 0}, astral: {pre: ASTRAL, sh: 2}}

type Ctx = {variant: string, pre: string, sh: number, measure: (steps: any[], out: any) => Promise<any>}
type Case = {name: string, behaviors: string[], note: string, build: (p: P, c: Ctx) => void | Promise<void>}
const cases: Case[] = []
const C = (c: Case) => cases.push(c)
/** Values of expressions in a run of its own (not recorded): the pointer's coordinates are data of the input. */
async function measure(c: Ctx, doc: string, exts: any[], probes: Record<string, any>, before: any[] = []) {
  const steps: any[] = [...before, {...op("view.mount", {doc, extensions: exts}), as: "v"}, op("clock.advance", {ms: 100})]
  const out: any = {}
  for (const [k, e] of Object.entries(probes)) {
    if (k.startsWith("_")) { steps.push(e); continue }
    steps.push({...e, as: k}); out[k] = $(k)
  }
  return await c.measure(steps, out)
}

// ===================================================================== P: the pointer over the editor (tooltip.ts:720-730)
C({name: "P.crashedPending", behaviors: V("HoverPlugin.mousemove.B2", "HoverPlugin.tooltip.B1", "HoverPlugin.mousemove.B3"),
  note: "a showTooltip tooltip whose create throws crashes the tooltip plugin (no host view); a deferred source: the pointer's request at 'hello' resolves to a shown tooltip, then activateHover leaves a second request pending; the pointer moves to line 2: the pending request makes the close test run, which closes the shown tooltip and drops the request",
  build: async (p, c) => {
    const doc = c.pre + DOC_H, a = 1 + c.sh, b = 14 + c.sh
    const r = await measure(c, doc, [], {a: coordsAt(a), b: coordsAt(b)})
    p.let("errors", lst([]))
    p.let("bad", tip(0, op("create.throwing", {message: "boom"})))
    hover(p, {answer: "deferred"})
    mount(p, doc, [$("ext"), show($("bad")), op("ext.exceptionSink", {log: $("errors")})])
    p.o("plugin", op("tooltipPlugin.state", {view: V_}))
    p.o("aimedA", coordsAt(a)); p.o("aimedB", coordsAt(b))
    p.move(r.a.left + 2, mid(r.a)); p.adv(30)
    p.o("pending0", op("hover.pending", {view: V_, ext: $("ext")}))
    p.do(op("deferred.resolve", {source: $("src"), index: 0, value: tip(a, box("h", {text: "hover"}))}))
    p.o("shown", active())
    p.do(op("activateHover", {view: V_, pos: 3 + c.sh, side: 1}))
    p.o("pending1", op("hover.pending", {view: V_, ext: $("ext")}))
    p.move(r.b.left + 2, mid(r.b))
    p.o("afterMove", active()); p.o("pending2", op("hover.pending", {view: V_, ext: $("ext")}))
    p.adv(30)
    p.o("calls", take("calls")); p.o("errors", take("errors"))
  }})
C({name: "P.rearm", behaviors: V("HoverPlugin.mousemove.B1", "HoverPlugin.checkHover.B1"),
  note: "hoverTime 100 and a source answering null: a move at t 100 arms the timer; a second move at t 150 finds it armed; the timer at t 200 sees 50 ms of rest and waits 50 more: the source is called once, at t 250",
  build: async (p, c) => {
    const doc = c.pre + DOC_P, at = 5 + c.sh
    const r = await measure(c, doc, [], {a: coordsAt(at)})
    hover(p, {answer: "value", value: null}, {hoverTime: 100})
    mount(p, doc, [$("ext")])
    p.o("aimed", coordsAt(at))
    p.move(r.a.left + 2, mid(r.a)); p.adv(50)
    p.move(r.a.left + 3, mid(r.a)); p.adv(200)
    p.o("calls", take("calls")); p.o("now", op("clock.now"))
  }})
C({name: "P.otherHost", behaviors: V("HoverPlugin.mousemove.B2", "HoverPlugin.tooltip.B1"),
  note: "two hoverTooltip extensions, the first (b) with a source answering null and the second (a) with a range tooltip over the whole document: a's tooltip is shown in the shared host; the pointer moves to line 3, outside the host: b, whose field is empty and which has no pending request, does nothing (no uncaught error), and a keeps its tooltip",
  build: async (p, c) => {
    const doc = c.pre + DOC_P, at = 5 + c.sh, far = doc.indexOf("eight")
    const r = await measure(c, doc, [], {a: coordsAt(at), f: coordsAt(far)})
    p.let("pageErrors", op("page.errors"))
    hover(p, {answer: "value", value: null}, {hoverTime: 10}, "B")
    hover(p, {answer: "one", tips: [{pos: 0, end: doc.length, create: box("a", {text: "range"})}]}, {hoverTime: 10}, "A")
    mount(p, doc, [$("extB"), $("extA")])
    p.o("aimed", coordsAt(at)); p.o("aimedFar", coordsAt(far))
    p.move(r.a.left + 2, mid(r.a)); p.adv(30)
    p.o("shownA", active("extA")); p.o("shownB", active("extB")); p.o("rects", op("tooltips.rects", {view: V_}))
    p.move(r.f.left + 2, mid(r.f)); p.adv(5)
    p.o("afterA", active("extA")); p.o("afterB", active("extB"))
    p.o("pageErrors", op("copy", {of: $("pageErrors")}))
  }})
C({name: "P.pointAtEnd", behaviors: V("HoverPlugin.mousemove.B3"),
  note: "an editor 300 px tall over a three-line document; the pointer opens a point tooltip (shown above) at the document's end, then moves 30 px below docBottom (documentTop + paddingTop + contentHeight): posAtCoords there is the document's length, the tooltip's pos, so it stays open",
  build: async (p, c) => {
    const doc = c.pre + DOC_H, exts = [theme({"&": {height: "300px"}})]
    const r = await measure(c, doc, exts, {a: coordsAt(doc.length), g: op("view.docGeometry", {view: V_})})
    const x = Math.round(r.a.left) + 2, below = Math.round(r.g.documentTop + r.g.paddingTop + r.g.contentHeight) + 30
    hover(p, {answer: "one", tips: [{create: box("p", {text: "point"}), options: {above: true}}]})
    mount(p, doc, [$("ext"), ...exts])
    p.o("aimed", coordsAt(doc.length)); p.o("geometry", op("view.docGeometry", {view: V_}))
    p.o("scroller", op("view.metrics", {view: V_}))
    p.move(x, mid(r.a)); p.adv(30); p.o("opened", active())
    p.o("posBelow", op("view.posAtCoords", {view: V_, x, y: below}))
    p.move(x, below); p.adv(5); p.o("below", active())
    p.o("calls", take("calls"))
  }})

// ===================================================================== L: the pointer leaving the editor (tooltip.ts:742-756)
C({name: "L.crashedLeave", behaviors: V("HoverPlugin.mouseleave.B2", "HoverPlugin.tooltip.B1"),
  note: "a showTooltip tooltip whose create throws crashes the tooltip plugin (no host view); the pointer opens a hover tooltip at 'hello', then leaves the editor to the page: with no host to have gone into, the leave clears the tooltip",
  build: async (p, c) => {
    const doc = c.pre + DOC_H, a = 1 + c.sh
    const r = await measure(c, doc, [], {a: coordsAt(a)})
    p.let("errors", lst([]))
    p.let("bad", tip(0, op("create.throwing", {message: "boom"})))
    hover(p, {answer: "one", tips: [{create: box("h", {text: "hover"})}]})
    mount(p, doc, [$("ext"), show($("bad")), op("ext.exceptionSink", {log: $("errors")})])
    p.o("plugin", op("tooltipPlugin.state", {view: V_})); p.o("aimed", coordsAt(a))
    p.move(r.a.left + 2, mid(r.a)); p.adv(30); p.o("shown", active())
    p.move(700, 500); p.o("left", active())
    p.o("calls", take("calls")); p.o("errors", take("errors"))
  }})
C({name: "L.leaveEmpty", behaviors: V("HoverPlugin.mouseleave.B2", "HoverPlugin.mouseleave.B1"),
  note: "a source answering null: the pointer rests over 'two' (the source is called, nothing is shown), then leaves the editor to the page: with the field empty the leave dispatches nothing (the update listener sees no transaction)",
  build: async (p, c) => {
    const doc = c.pre + DOC_P, at = 5 + c.sh
    const r = await measure(c, doc, [], {a: coordsAt(at)})
    p.let("updates", lst([]))
    hover(p, {answer: "value", value: null})
    mount(p, doc, [$("ext"), op("ext.updateLog", {log: $("updates")})])
    p.o("aimed", coordsAt(at))
    p.move(r.a.left + 2, mid(r.a)); p.adv(30)
    p.o("before", take("updates")); p.o("calls", take("calls"))
    p.move(700, 500); p.adv(30)
    p.o("left", active()); p.o("afterLeave", take("updates"))
  }})
/** The steps that open a hover tooltip (or, with two sources, two) in a configured parent `par`. */
function openInParent(p: P, doc: string, at: any, two: boolean) {
  p.let("updates", lst([]))
  p.let("par", op("page.container"))
  hover(p, {answer: "one", tips: [{create: box("a", {width: 60, height: 30})}]}, {hoverTime: 10}, "A")
  if (two) hover(p, {answer: "one", tips: [{create: box("b", {width: 60, height: 30})}]}, {hoverTime: 10}, "B")
  mount(p, doc, [$("extA"), ...(two ? [$("extB")] : []), op("ext.tooltips", {config: rec({parent: $("par")})}),
    op("ext.updateLog", {log: $("updates")})])
  p.move(at.left + 2, mid(at)); p.adv(30)
}
for (const two of [false, true])
  C({name: two ? "L.watchOneClosed" : "L.watchLocked",
    behaviors: two ? V("HoverPlugin.watchTooltipLeave.B1", "HoverPlugin.mouseleave.B2", "hoverTooltip.B8")
      : V("HoverPlugin.watchTooltipLeave.B1", "HoverPlugin.mouseleave.B2", "activateHover.B3"),
    note: two
      ? "tooltips({parent}) and two hoverTooltip extensions (A, then B), both shown in the host; the pointer leaves the editor into the host (both watch it); closeHoverTooltip(B) empties B's field while the host stays for A's; the pointer leaves the host to the page: A's watcher clears A (one transaction), B's, with its field empty, dispatches nothing"
      : "tooltips({parent}); the pointer opens a hover tooltip and leaves the editor into it (the plugin watches the host); activateHover, while the pointer is in the host, replaces the value with a locked one; the pointer leaves the host to the page: the locked value is kept",
    build: async (p, c) => {
      const doc = c.pre + DOC_H, a = 1 + c.sh
      const r = await measure(c, doc, [], {a: coordsAt(a)})
      const m = new P()
      openInParent(m, doc, r.a, two)
      m.o("rects", op("tooltips.rects", {view: V_, root: $("par")}))
      const host = (await c.measure(m.steps, m.out)).rects[0]
      openInParent(p, doc, r.a, two)
      p.o("aimed", coordsAt(a)); p.o("rects", op("tooltips.rects", {view: V_, root: $("par")}))
      p.o("shownA", active("extA")); if (two) p.o("shownB", active("extB"))
      p.move(host.left + 10, host.top + 10)
      p.o("inHostA", active("extA")); if (two) p.o("inHostB", active("extB"))
      if (two) p.do(op("view.dispatch", {view: V_, spec: rec({effects: op("effect.closeHoverTooltip", {ext: $("extB")})})}))
      else p.do(op("activateHover", {view: V_, pos: a, side: 1}))
      p.o("changedA", active("extA")); if (two) p.o("changedB", active("extB"))
      p.o("rectsAfter", op("tooltips.rects", {view: V_, root: $("par")}))
      p.o("updatesBefore", take("updates"))
      p.move(700, 500); p.adv(30)
      p.o("leftA", active("extA")); if (two) p.o("leftB", active("extB"))
      p.o("updatesAfter", take("updates"))
      p.o("callsA", take("callsA")); if (two) p.o("callsB", take("callsB"))
    }})

// ===================================================================== I: the host's box (tooltip.ts:779-780)
for (const side of ["left", "below"] as const)
  C({name: side == "left" ? "I.leftOfBox" : "I.belowBox", behaviors: V("isInTooltip.B1", "HoverPlugin.mousemove.B3"),
    note: side == "left"
      ? "a 60 by 40 px hover tooltip below 'three' on line 1; the pointer 20 px left of the host's box, 10 px below its top (inside its vertical span, over line 2's text): outside the box, so the close test runs and closes it"
      : "a 60 by 40 px hover tooltip below 'three' on line 1; the pointer 10 px right of the host's left edge, 15 px below its bottom (inside its horizontal span): outside the box, so the close test runs and closes it",
    build: async (p, c) => {
      const doc = c.pre + DOC_P, at = 9 + c.sh
      const src = {answer: "one", tips: [{create: box("h", {width: 60, height: 40})}]}
      const r = await measure(c, doc, [], {a: coordsAt(at)})
      const m = new P()
      hover(m, src); mount(m, doc, [$("ext")]); m.move(r.a.left + 2, mid(r.a)); m.adv(30)
      m.o("rects", op("tooltips.rects", {view: V_}))
      const host = (await c.measure(m.steps, m.out)).rects[0]
      const x = side == "left" ? Math.round(host.left) - 20 : Math.round(host.left) + 10
      const y = side == "left" ? Math.round(host.top) + 10 : Math.round(host.bottom) + 15
      hover(p, src); mount(p, doc, [$("ext")])
      p.o("aimed", coordsAt(at))
      p.move(r.a.left + 2, mid(r.a)); p.adv(30); p.o("shown", active()); p.o("rects", op("tooltips.rects", {view: V_}))
      p.o("pos", op("view.posAtCoords", {view: V_, x, y}))
      p.move(x, y); p.adv(5); p.o("moved", active())
      p.o("calls", take("calls"))
    }})

// ===================================================================== R: isOverRange's rectangle and range (tooltip.ts:786-788)
for (const side of ["left", "right", "top"] as const)
  C({name: "R.pad" + side[0].toUpperCase() + side.slice(1), behaviors: V("isOverRange.B1", "HoverPlugin.mousemove.B3"),
    note: `the editor's element with a 20 px padding (the scroll element inset by 20 px); a range tooltip over the whole document opened by the pointer over 'two'; the pointer moves 10 px ${side == "top" ? "above" : side == "left" ? "left of" : "right of"} the scroll element, over the editor's own padding (on ${side == "top" ? "'two''s column" : "line 1's middle"}): outside the scroll element's rectangle, so the tooltip closes`,
    build: async (p, c) => {
      const doc = c.pre + DOC_P, at = 5 + c.sh, exts = [theme({"&": {padding: "20px"}})]
      const r = await measure(c, doc, exts, {a: coordsAt(at), m: op("view.metrics", {view: V_})})
      const s = r.m.scroll
      const x = side == "left" ? Math.round(s.left) - 10 : side == "right" ? Math.round(s.right) + 10 : Math.round(r.a.left) + 2
      const y = side == "top" ? Math.round(s.top) - 10 : mid(r.a)
      hover(p, {answer: "one", tips: [{pos: 0, end: doc.length, create: box("r", {text: "range"})}]})
      mount(p, doc, [$("ext"), ...exts])
      p.o("aimed", coordsAt(at)); p.o("metrics", op("view.metrics", {view: V_}))
      p.move(r.a.left + 2, mid(r.a)); p.adv(30); p.o("shown", active()); p.o("rects", op("tooltips.rects", {view: V_}))
      p.o("estimate", op("view.posAtCoords", {view: V_, x, y, precise: false}))
      p.move(x, y); p.adv(5); p.o("moved", active())
      p.o("calls", take("calls"))
    }})
C({name: "R.beforeRange", behaviors: V("isOverRange.B2", "HoverPlugin.mousemove.B3"),
  note: "a range tooltip over 'five six' (line 2, from 'five' to the line's end) opened by the pointer over 'five'; the pointer moves to 'four', before the range's start on the same line: the estimated position is below from, so the tooltip closes",
  build: async (p, c) => {
    const doc = c.pre + DOC_P, from = doc.indexOf("five"), to = doc.indexOf("\nseven"), at = from + 1, before = doc.indexOf("four") + 1
    const r = await measure(c, doc, [], {a: coordsAt(at), b: coordsAt(before)})
    hover(p, {answer: "one", range: [from, to], tips: [{pos: from, end: to, create: box("r", {text: "range"})}]})
    mount(p, doc, [$("ext")])
    p.o("aimed", coordsAt(at)); p.o("aimedBefore", coordsAt(before))
    p.move(r.a.left + 2, mid(r.a)); p.adv(30); p.o("shown", active()); p.o("rects", op("tooltips.rects", {view: V_}))
    p.o("estimate", op("view.posAtCoords", {view: V_, x: r.b.left + 2, y: mid(r.b), precise: false}))
    p.move(r.b.left + 2, mid(r.b)); p.adv(5); p.o("moved", active())
    p.o("calls", take("calls"))
  }})

// ===================================================================== A: activateHover and its lock (tooltip.ts:853, :890-892)
C({name: "A.untilThroughMapping", behaviors: V("hoverTooltip.B9", "activateHover.B3", "hoverTooltip.B6"),
  note: "activateHover at 'two' with until: a selection; an insertion of 'XY' at 0 (no selection: the lock answers false) maps the tooltip into a new array, which keeps the lock; a selection then clears it",
  build: (p, c) => {
    const doc = c.pre + DOC_P, at = 5 + c.sh
    hover(p, {answer: "one", tips: [{create: box("t", {text: "t"})}]})
    mount(p, doc, [$("ext")])
    p.do(op("activateHover", {view: V_, pos: at, side: 1, until: "selection"}))
    p.o("shown", active())
    p.do(op("view.dispatch", {view: V_, spec: {changes: {from: 0, insert: "XY"}}}))
    p.o("mapped", active())
    p.do(op("view.dispatch", {view: V_, spec: {selection: {anchor: 1}}}))
    p.o("afterSelection", active())
    p.o("calls", take("calls"))
  }})
C({name: "A.foreignTooltip", behaviors: V("activateHover.B2", "activateHover.B1"),
  note: "activateHover with a tooltip option that is a hoverTooltip extension not installed in the view (its active field belongs to no plugin): no plugin is found, so every plugin of the view runs its source",
  build: (p, c) => {
    const doc = c.pre + DOC_P, at = 5 + c.sh
    hover(p, {answer: "one", tips: [{create: box("t", {text: "t"})}]})
    hover(p, {answer: "one", tips: [{create: box("x", {text: "x"})}]}, {hoverTime: 10}, "X")
    mount(p, doc, [$("ext")])
    p.do(op("activateHover", {view: V_, pos: at, side: 1, tooltip: $("extX")}))
    p.o("shown", active())
    p.o("calls", take("calls")); p.o("callsX", take("callsX"))
  }})
C({name: "A.noUntilMove", behaviors: V("activateHover.B3", "HoverPlugin.mousemove.B2"),
  note: "activateHover at 'two' without options (the lock is a function returning false); the pointer then moves over 'eight' on line 3, outside the host, and leaves the editor: the locked tooltip stays",
  build: async (p, c) => {
    const doc = c.pre + DOC_P, at = 5 + c.sh, far = doc.indexOf("eight")
    const r = await measure(c, doc, [], {f: coordsAt(far)})
    hover(p, {answer: "one", tips: [{create: box("t", {text: "t"})}]})
    mount(p, doc, [$("ext")])
    p.do(op("activateHover", {view: V_, pos: at, side: 1})); p.adv(30)
    p.o("shown", active()); p.o("rects", op("tooltips.rects", {view: V_})); p.o("aimed", coordsAt(far))
    p.move(r.f.left + 2, mid(r.f)); p.adv(5); p.o("moved", active())
    p.move(700, 500); p.adv(5); p.o("left", active())
    p.o("calls", take("calls"))
  }})

async function main() {
  const errors: string[] = []
  const b = await openBrowser({crate: "ferrum-view", chunk: "tooltip"})
  const engine = await b.stamp("linux")
  const measureRun = async (steps: any[], out: any) => {
    const r: any = await b.run(encode({steps, out, engine}))
    if (!r || !("ok" in r)) throw new Error(`gen-mut-3: measure failed: ${JSON.stringify(r)}`)
    return r.ok
  }
  const built: {item: string, behaviors: string[], input: any}[] = []
  for (const cs of cases) {
    if (ONLY && !cs.name.startsWith(ONLY)) continue
    for (const [v, {pre, sh}] of Object.entries(VARIANTS)) {
      const p = new P()
      await cs.build(p, {variant: v, pre, sh, measure: measureRun})
      for (const id of cs.behaviors) if (!ITEM[id]) errors.push(`${cs.name}: no behavior ${id}`)
      const input: any = {case: cs.name + "." + v, note: cs.note, steps: p.steps, out: p.out}
      built.push({item: ITEM[cs.behaviors[0]], behaviors: cs.behaviors, input: encode({engine, ...input})})
    }
  }
  if (errors.length && !DRY) throw new Error(errors.join("\n"))
  if (ONLY && !DRY) throw new Error("ONLY is for DRY runs")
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
