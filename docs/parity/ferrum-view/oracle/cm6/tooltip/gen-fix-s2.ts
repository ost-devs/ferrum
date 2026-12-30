// Second sample fix generator of chunk `tooltip` (ferrum-view): the fixtures the fix run "tooltip, second sample"
// (docs/parity/ferrum-view/cards/spec-auditor.md) wrote for the mismatches the second sample's verifiers recorded
// (docs/parity/ferrum-view/raw/verify-drawn-6.jsonl) and for the `equivalent` rows of
// docs/parity/ferrum-view/raw/tooltip-mutants.jsonl that the section sent back to cm6:
//   M.* fixed positioning's fallback (mirrors/cm6/view/src/tooltip.ts:270-298): on Safari an editor translated on one
//       axis only (:278), a first tooltip hidden after its placement (:276), a first tooltip placed at left 0px (:276);
//       elsewhere a transformed body, the fixed node's offsetParent (:283); a scaled editor at the measure that detects
//       the fallback (:286-295);
//   K.* the container's theme classes (tooltip.ts:224-233): a parent and a theme changed in one transaction, then the
//       theme brought back; no parent, a theme change with the editor's class attribute changed and unchanged;
//   W.* a tooltip wider than its space (tooltip.ts:336-341), left to right and right to left, fixed and in the absolute
//       fallback with fractional rectangles, placed again after it grows;
//   C.* tooltipConfig's combine (tooltip.ts:141-146): two configurations at different precedences for position,
//       parent and tooltipSpace;
//   T.* the Tooltip object (tooltip.ts:469-489): the facet's order, `end` unread by the plugin, the hover field's
//       mapping of a tooltip whose members are not its own (Object.assign, tooltip.ts:841);
//   H.* closeHoverTooltip (tooltip.ts:915): two calls on one extension, one transaction carrying two.
// It appends to docs/parity/ferrum-view/fixtures/tooltip.jsonl after gen-mut-3.ts's last fixture (fixtureWriter(path,
// false), ids from the one after the file's last, F0493 in this run); oracle/cm6/order.json runs it after gen-mut-3.ts.
// Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/tooltip/gen-fix-s2.ts
// (with DRY=1 it prints the outputs and writes nothing; with OUT=<file> it writes a fresh file there instead, the
// same ids, for a trial of tools/spec_mutants.py --fixtures; ONLY=<prefix> keeps the cases whose name starts with it,
// for DRY runs only). Each fixture is a program of interp.ts (its header documents every op; this run added
// page.bodyStyle, ext.prec, view.className, ext.editorAttributes, effect.value and tooltip.inherited, under "Ops of the
// second sample's fix run"), run in the page of tools/cm6/browser.ts,
// each program in a fresh document and realm, on the page of the input's `platform` (linux when absent; safari for
// browser.safari, read once at module load, mirrors/cm6/view/src/browser.ts). K.editorClassUnchanged takes a theme's
// generated class name from a run of its own (`measure`, not recorded) that builds the same themes in the same order.
//
// Seed: none: every case is fixed (no draw from rng).
// Count: the cases below times their variants (the run prints the last id).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input, single element, many: one tooltip (M.*, K.*, W.*, C.*), two tooltips (T.order), two configurations (C.*), two
//     hoverTooltip extensions (H.*);
//   equal and duplicate elements, the same object reused: two closeHoverTooltip effects of one extension (H.*); a
//     configuration with an empty-string position before a truthy one (C.position);
//   adjacent, overlapping, nested: two tooltips at one position, the second moved below the first (T.order);
//   boundaries: a translation on one axis only (M.safariTranslated*), a tooltip placed at left 0px (M.safariLeftZero),
//     a first tooltip at top Outside with a left other than 0px (M.safariHiddenLeft); end absent, 0 and past pos
//     (T.end); a tooltip 2 px wider than its space, then 22 px, placed left of the space and of the page (W.*); an
//     editor class attribute unchanged across a theme change (K.editorClassUnchanged);
//   consumer and extreme values: the precedences Prec.high and the default (C.*); a scale of 1.5 (M.scaledDetected);
//     a tooltip whose create is inherited (T.inherited);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the M.*, K.*, W.* and C.* cases read no position the text changes
//     (one tooltip at 5 of an ASCII document, as gen-s4.ts's P.* cases); T.* and H.* run on ascii and astral (U+1D400
//     before the positions) variants;
//   100 times the typical size: none (the code these cases reach reads one or two tooltips and their configuration).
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
}
const V_ = $("v")
const box = (name: string, a: any = {}) => op("create.box", {name, ...a})
const tip = (pos: number, create: any, options?: any) => op("tooltip.make", {pos, create, ...(options ? {options} : {})})
const show = (t: any) => op("ext.showTooltip", {tooltip: t})
const theme = (spec: any, dark?: boolean) => op("ext.theme", {spec, ...(dark !== undefined ? {dark} : {})})
const coordsAt = (pos: number, side?: number) => op("view.coordsAtPos", {view: V_, pos, ...(side !== undefined ? {side} : {})})
const styles = (root?: any) => op("tooltips.styles", {view: V_, ...(root ? {root} : {})})
const rects = (root?: any) => op("tooltips.rects", {view: V_, ...(root ? {root} : {})})
const reposition = () => op("repositionTooltips", {view: V_})
function mount(p: P, doc: string, exts: any[]) { p.let("v", op("view.mount", {doc, extensions: exts})); p.adv() }
const ASTRAL = "\u{1D400}"
const DOC_P = "one two three\nfour five six\nseven eight\nnine"
const TEXT: Record<string, {pre: string, sh: number}> = {ascii: {pre: "", sh: 0}, astral: {pre: ASTRAL, sh: 2}}
type Ctx = {pre: string, sh: number, measure: (steps: any[], out: any) => Promise<any>}
type Case = {name: string, behaviors: string[], note: string, platform?: string, variants?: string[], build: (p: P, c: Ctx) => void | Promise<void>}
const cases: Case[] = []
const C = (c: Case) => cases.push(c)

// ===================================================================== M: fixed positioning's fallback (tooltip.ts:270-298)
for (const [name, transform] of [["M.safariTranslatedY", "translate(0px, 20px)"], ["M.safariTranslatedX", "translate(10px, 0px)"]] as const)
  C({name, platform: "safari", behaviors: V("tooltipPlugin.readMeasure.B3", "tooltipPlugin.writeMeasure.B10"),
    note: `safari page: the editor themed transform: ${transform} before the first measure; one 100 by 40 tooltip at 5: the bounding-rectangle test sees the node displaced on one axis only`,
    build: p => {
      p.let("t", tip(5, box("t", {width: 100, height: 40})))
      mount(p, DOC_P, [show($("t")), theme({"&": {transform}})])
      p.o("anchor", coordsAt(5)); p.o("styles", styles()); p.o("rects", rects())
    }})
C({name: "M.safariHiddenLeft", platform: "safari", behaviors: V("tooltipPlugin.readMeasure.B3", "tooltipPlugin.writeMeasure.B1"),
  note: "safari page, untransformed editor: a tooltip placed at left 46px is hidden (top Outside) by a tooltipSpace below its anchor, then shown again by restoring the space: the measure that shows it reads top Outside with left 46px, so Safari's test does not run and the tooltip stays fixed",
  build: p => {
    p.let("space", op("cell.make", {value: {left: 0, top: 0, right: 800, bottom: 600}}))
    p.let("t", tip(5, box("t", {width: 100, height: 40})))
    mount(p, DOC_P, [show($("t")), op("ext.tooltips", {config: rec({tooltipSpace: op("fn.space", {cell: $("space")})})})])
    p.o("placed", styles())
    p.do(op("cell.set", {cell: $("space"), value: {left: 0, top: 300, right: 800, bottom: 600}}))
    p.do(reposition()); p.adv(); p.o("hidden", styles())
    p.do(op("cell.set", {cell: $("space"), value: {left: 0, top: 0, right: 800, bottom: 600}}))
    p.do(reposition()); p.adv(); p.o("shown", styles())
  }})
C({name: "M.safariLeftZero", platform: "safari", behaviors: V("tooltipPlugin.readMeasure.B3", "tooltipPlugin.writeMeasure.B3"),
  note: "safari page, untransformed editor: a tooltipSpace 100 px wide places a tooltip wider than it at left 0px, top 24px; a second measure (repositionTooltips) reads left 0px with top 24px, so Safari's test does not run and the tooltip stays fixed",
  build: p => {
    p.let("t", tip(5, box("t", {width: 100, height: 40})))
    mount(p, DOC_P, [show($("t")), op("ext.tooltips", {config: rec({tooltipSpace: op("fn.space", {cell: op("cell.make", {value: {left: 0, top: 0, right: 100, bottom: 600}})})})})])
    p.o("placed", styles())
    p.do(reposition()); p.adv(); p.o("again", styles())
  }})
C({name: "M.bodyTransformed", behaviors: V("tooltipPlugin.readMeasure.B3", "tooltipPlugin.writeMeasure.B10"),
  note: "linux page: the body styled transform: translate(0px, 0px) before the editor is mounted, so the fixed tooltip node's offsetParent is the document's body: cm6 keeps fixed positioning",
  build: p => {
    p.do(op("page.bodyStyle", {css: "transform: translate(0px, 0px); margin: 0"}))
    p.let("t", tip(5, box("t", {width: 100, height: 40})))
    mount(p, DOC_P, [show($("t"))])
    p.o("anchor", coordsAt(5)); p.o("styles", styles()); p.o("rects", rects())
  }})
C({name: "M.scaledDetected", behaviors: V("tooltipPlugin.readMeasure.B4", "tooltipPlugin.readMeasure.B3", "tooltipPlugin.writeMeasure.B10"),
  note: "linux page, default fixed positioning: the editor themed transform: scale(1.5) with origin 0 0 is mounted with no tooltip and left to settle; a tooltip is then added through a state field: the one measure that follows detects the fallback (the node's offsetParent is the editor) and places the tooltip in that same measure with the view's scale",
  build: p => {
    p.let("list", op("tooltipList.make"))
    p.let("t", tip(5, box("t", {width: 100, height: 40})))
    mount(p, DOC_P, [op("tooltipList.ext", {of: $("list")}), theme({"&": {transform: "scale(1.5)", transformOrigin: "0 0"}})])
    p.do(op("view.dispatch", {view: V_, spec: rec({effects: op("tooltipList.effect", {of: $("list"), tooltips: lst([$("t")])})})}))
    for (let i = 1; i <= 10; i++) { p.adv(10); p.o("styles" + i * 10, styles()) }
    p.o("anchor", coordsAt(5)); p.o("rects", rects())
  }})

// ===================================================================== K: the container's theme classes (tooltip.ts:224-233)
const DARK = () => theme({}, true), LIGHT = () => theme({})
C({name: "K.containerStale", behaviors: V("tooltipPlugin.update.B5"),
  note: "tooltips({parent}) in a compartment and a theme in another: one transaction moves the tooltips to a second parent and turns the theme dark (the new container gets the dark theme classes while the plugin's recorded classes stay the light ones); a second transaction turns the theme back to the same light theme extension: the recorded classes equal the view's again, so the second container keeps the dark classes",
  build: p => {
    p.let("par1", op("page.container")); p.let("par2", op("page.container"))
    p.let("cp", op("compartment.make")); p.let("ct", op("compartment.make"))
    p.let("t", tip(5, box("t", {width: 100, height: 40})))
    p.let("light", LIGHT())
    mount(p, DOC_P, [show($("t")), op("compartment.of", {comp: $("cp"), ext: op("ext.tooltips", {config: rec({parent: $("par1")})})}),
      op("compartment.of", {comp: $("ct"), ext: $("light")})])
    p.o("editor0", op("view.className", {view: V_})); p.o("container0", op("page.containerClass", {of: $("par1")}))
    p.do(op("view.dispatch", {view: V_, spec: rec({effects: lst([
      op("effect.reconfigure", {comp: $("cp"), ext: op("ext.tooltips", {config: rec({parent: $("par2")})})}),
      op("effect.reconfigure", {comp: $("ct"), ext: DARK()})])})})); p.adv()
    p.o("editor1", op("view.className", {view: V_})); p.o("container1", op("page.containerClass", {of: $("par2")}))
    p.do(op("view.dispatch", {view: V_, spec: rec({effects: op("effect.reconfigure", {comp: $("ct"), ext: $("light")})})})); p.adv()
    p.o("editor2", op("view.className", {view: V_})); p.o("container2", op("page.containerClass", {of: $("par2")}))
    p.o("styles", styles($("par2")))
  }})
C({name: "K.editorClass", behaviors: V("tooltipPlugin.update.B5"),
  note: "no parent configured (the container is the editor element): the theme turns dark, then back to the same light theme extension, with a class \"extra\" from editorAttributes, the editor not focused; the editor element's class after each",
  build: p => {
    p.let("ct", op("compartment.make"))
    p.let("t", tip(5, box("t", {width: 100, height: 40})))
    p.let("light", LIGHT())
    mount(p, DOC_P, [show($("t")), op("compartment.of", {comp: $("ct"), ext: $("light")}), op("ext.editorAttributes", {attrs: {class: "extra"}})])
    p.o("editor0", op("view.className", {view: V_}))
    for (const [i, ext] of [[1, DARK()], [2, $("light")]] as const) {
      p.do(op("view.dispatch", {view: V_, spec: rec({effects: op("effect.reconfigure", {comp: $("ct"), ext})})})); p.adv()
      p.o("editor" + i, op("view.className", {view: V_}))
    }
    p.o("styles", styles())
  }})

C({name: "K.editorClassUnchanged", behaviors: V("tooltipPlugin.update.B5"),
  note: "no parent configured: the editor's class attribute comes out the same while the theme classes change: with a first light theme always present, a compartment holding an editorAttributes class equal to a second light theme's generated class is reconfigured to that second theme (the class name is data, read in a run of its own that builds the same two themes in the same order in a fresh realm); the editor element's class after it",
  build: async (p, c) => {
    const r = await c.measure([{...LIGHT(), as: "t0"}, {...LIGHT(), as: "t1"}, {...op("view.mount", {doc: DOC_P, extensions: [$("t0"), $("t1")]}), as: "v"},
      {...op("view.className", {view: V_}), as: "cls"}], {cls: $("cls")})
    const token = (r.cls as string).split(" ").pop()!
    p.let("t0", LIGHT()); p.let("t1", LIGHT())
    p.let("ca", op("compartment.make"))
    p.let("t", tip(5, box("t", {width: 100, height: 40})))
    mount(p, DOC_P, [show($("t")), $("t0"), op("compartment.of", {comp: $("ca"), ext: op("ext.editorAttributes", {attrs: {class: token}})})])
    p.o("editor0", op("view.className", {view: V_}))
    p.do(op("view.dispatch", {view: V_, spec: rec({effects: op("effect.reconfigure", {comp: $("ca"), ext: $("t1")})})})); p.adv()
    p.o("editor1", op("view.className", {view: V_}))
    p.o("styles", styles())
  }})

// ===================================================================== W: a tooltip wider than its space (tooltip.ts:336-341)
for (const [name, rtl, shift] of [["W.wideLtr", false, null], ["W.wideRtl", true, null], ["W.wideRtlShifted", true, "translate(0.37px, 0.21px)"],
                                  ["W.wideLtrShifted", false, "translate(0.37px, 0.21px)"]] as const)
  C({name, behaviors: V("tooltipPlugin.writeMeasure.B3"),
    note: `a tooltipSpace from x 20.3 to 110.7, a tooltip 100.3 px wide (its border adds 2) with an arrow, clip false and an offset of (7, 3), ${rtl ? "right to left (contentAttributes dir rtl)" : "left to right"}${shift ? `, the editor themed transform: ${shift} (fixed positioning falls back to absolute, so the node's rectangle has a fractional left)` : ""}; then the tooltip's content grows to 120.7 px and repositionTooltips places it again from its placed rectangle`,
    build: p => {
      p.let("t", tip(5, box("t", {width: 100.3, height: 40, offset: {x: 7, y: 3}}), {arrow: true, clip: false}))
      const exts: any[] = [show($("t")), op("ext.tooltips", {config: rec({tooltipSpace: op("fn.space", {cell: op("cell.make", {value: {left: 20.3, top: 0, right: 110.7, bottom: 600}})})})})]
      if (rtl) exts.push(op("ext.contentAttributes", {attrs: {dir: "rtl"}}))
      if (shift) exts.push(theme({"&": {transform: shift}}))
      mount(p, DOC_P, exts)
      p.o("anchor", coordsAt(5)); p.o("placed", styles()); p.o("rects", rects())
      p.do(op("tooltips.setSize", {view: V_, index: 0, width: 120.7, height: 40}))
      p.do(reposition()); p.adv()
      p.o("grown", styles()); p.o("rectsGrown", rects())
    }})

// ===================================================================== T: the Tooltip object (tooltip.ts:469-489, :841)
for (const order of ["AB", "BA"])
  C({name: "T.order" + order, variants: ["ascii", "astral"], behaviors: V("Tooltip.B1", "tooltipPlugin.writeMeasure.B7"),
    note: `two 100 by 40 tooltips A and B at the same position, given to showTooltip in the order ${order}: the one given first is placed below the anchor, the second moved below it`,
    build: (p, c) => {
      const at = 5 + c.sh
      p.let("A", tip(at, box("A", {width: 100, height: 40}))); p.let("B", tip(at, box("B", {width: 100, height: 40})))
      mount(p, c.pre + DOC_P, order.split("").map(n => show($(n))))
      p.o("anchor", coordsAt(at)); p.o("styles", styles())
    }})
C({name: "T.end", variants: ["ascii", "astral"], behaviors: V("Tooltip.B1"),
  note: "three editors in turn, each with one 100 by 40 tooltip at the same position: without end, with end 0 and with end past pos: the plugin never reads end, so the three are placed alike",
  build: (p, c) => {
    const at = 5 + c.sh, doc = c.pre + DOC_P
    for (const [k, end] of [["none", undefined], ["zero", 0], ["past", 40 + c.sh]] as const) {
      p.let("t" + k, op("tooltip.make", {pos: at, create: box("t", {width: 100, height: 40}), ...(end !== undefined ? {end} : {})}))
      p.let("v", op("view.mount", {doc, extensions: [show($("t" + k))]})); p.adv()
      p.o("styles_" + k, styles())
      p.do(op("view.destroy", {view: V_}))
    }
  }})
C({name: "T.inherited", variants: ["ascii", "astral"], behaviors: V("Tooltip.B1", "hoverTooltip.B6"),
  note: "a hover source answering a tooltip whose create is inherited from its prototype (an own member foo: 7 beside pos); activateHover shows it; an insertion of 'XY' at 0 maps the field's value by Object.assign, which copies own members only: the copy has no create, the hover host's update throws, and the exception sink records it",
  build: (p, c) => {
    const at = 5 + c.sh, doc = c.pre + DOC_P
    p.let("errors", lst([])); p.let("calls", lst([]))
    p.let("src", op("source.make", {calls: $("calls"), answer: "value", value: op("tooltip.inherited", {pos: at, create: box("h", {text: "hover"}), options: {foo: 7}})}))
    p.let("ext", op("ext.hoverTooltip", {source: $("src")}))
    mount(p, doc, [$("ext"), op("ext.exceptionSink", {log: $("errors")})])
    p.do(op("activateHover", {view: V_, pos: at, side: 1})); p.adv()
    p.o("shown", op("hover.active", {view: V_, ext: $("ext")})); p.o("hostShown", op("hover.host", {view: V_}))
    p.do(op("view.dispatch", {view: V_, spec: rec({changes: rec({from: 0, insert: "XY"})})})); p.adv()
    p.o("mapped", op("hover.active", {view: V_, ext: $("ext")})); p.o("hostMapped", op("hover.host", {view: V_}))
    p.o("plugin", op("tooltipPlugin.state", {view: V_}))
    p.o("errors", op("log.take", {of: $("errors")}))
  }})

// ===================================================================== C: tooltipConfig's combine (tooltip.ts:141-146)
const cfg = (o: any) => op("ext.tooltips", {config: rec(o)})
const high = (e: any) => op("ext.prec", {level: "high", ext: e})
const spaceFn = (r: any) => op("fn.space", {cell: op("cell.make", {value: r})})
const S1 = {left: 0, top: 0, right: 700, bottom: 500}, S2 = {left: 0, top: 0, right: 600, bottom: 400}
const CONFIGS: [string, string, (p: P) => any[]][] = [
  ["C.positionPrec", "tooltips({position: 'fixed'}), then Prec.high(tooltips({position: 'absolute'})): the higher precedence comes first", () => [cfg({position: "fixed"}), high(cfg({position: "absolute"}))]],
  ["C.positionOrder", "tooltips({position: 'fixed'}), then tooltips({position: 'absolute'}): at one precedence the first wins", () => [cfg({position: "fixed"}), cfg({position: "absolute"})]],
  ["C.positionEmpty", "tooltips({position: ''}), then tooltips({position: 'absolute'}): an empty string is skipped as falsy", () => [cfg({position: ""}), cfg({position: "absolute"})]],
  ["C.parentOrder", "tooltips({parent: P1}), then tooltips({parent: P2}): the first truthy parent", () => [cfg({parent: $("P1")}), cfg({parent: $("P2")})]],
  ["C.parentPrec", "tooltips({parent: P1}), then Prec.high(tooltips({parent: P2})): the higher precedence comes first", () => [cfg({parent: $("P1")}), high(cfg({parent: $("P2")}))]],
  ["C.parentNull", "tooltips({parent: null}), then tooltips({parent: P2}): a null parent is skipped", () => [cfg({parent: null}), cfg({parent: $("P2")})]],
  ["C.spaceFirstWithOne", "tooltips({position: 'fixed'}) without tooltipSpace, then tooltips({tooltipSpace: 700 by 500}), then tooltips({tooltipSpace: 600 by 400}): the first configuration that has a tooltipSpace", () => [cfg({position: "fixed"}), cfg({tooltipSpace: spaceFn(S1)}), cfg({tooltipSpace: spaceFn(S2)})]],
  ["C.spacePrec", "tooltips({tooltipSpace: 700 by 500}), then Prec.high(tooltips({tooltipSpace: 600 by 400})): the higher precedence comes first", () => [cfg({tooltipSpace: spaceFn(S1)}), high(cfg({tooltipSpace: spaceFn(S2)}))]],
]
for (const [name, what, exts] of CONFIGS)
  C({name, behaviors: name.startsWith("C.position") ? V("tooltipConfig.combine.B1", "tooltips.B1") : name.startsWith("C.parent") ? V("tooltipConfig.combine.B2", "tooltips.B1") : V("tooltipConfig.combine.B3", "tooltips.B1"),
    note: `one 100 by 40 tooltip at 5 whose view logs positioned(space); the configurations, in extension order: ${what}; the node's position style, which of the two parents holds the container, and the space positioned receives`,
    build: p => {
      p.let("P1", op("page.container")); p.let("P2", op("page.container")); p.let("log", lst([]))
      p.let("t", tip(5, box("t", {width: 100, height: 40, log: $("log"), methods: ["positioned"]})))
      mount(p, DOC_P, [show($("t")), ...exts(p)])
      p.o("inEditor", styles()); p.o("inP1", op("page.children", {of: $("P1")})); p.o("inP2", op("page.children", {of: $("P2")}))
      for (const k of ["P1", "P2"]) {
        p.o("styles" + k, op("label", {text: "no container"}))
        p.steps.push({...op("tooltips.styles", {view: V_, root: $(k)}), as: "styles" + k, if: op("page.children", {of: $(k)})})
      }
      p.o("positioned", op("log.take", {of: $("log")}))
    }})

// ===================================================================== H: closeHoverTooltip (tooltip.ts:915)
C({name: "H.twoCalls", variants: ["ascii", "astral"], behaviors: V("closeHoverTooltip.B1", "hoverTooltip.B8"),
  note: "two hoverTooltip extensions a and b, both opened by activateHover at the same position; two calls of closeHoverTooltip(a) give two distinct effects whose value is a's field; one transaction carries both: a is emptied, b keeps its tooltip, and the shared host keeps one section",
  build: (p, c) => {
    const at = 5 + c.sh
    for (const k of ["a", "b"]) {
      p.let("calls" + k, lst([]))
      p.let("src" + k, op("source.make", {calls: $("calls" + k), answer: "one", tips: [{create: box(k, {text: k})}]}))
      p.let("ext" + k, op("ext.hoverTooltip", {source: $("src" + k)}))
    }
    mount(p, c.pre + DOC_P, [$("exta"), $("extb")])
    p.do(op("activateHover", {view: V_, pos: at, side: 1})); p.adv()
    p.o("openA", op("hover.active", {view: V_, ext: $("exta")})); p.o("openB", op("hover.active", {view: V_, ext: $("extb")}))
    p.o("hostOpen", op("hover.host", {view: V_}))
    p.let("x1", op("effect.closeHoverTooltip", {ext: $("exta")})); p.let("x2", op("effect.closeHoverTooltip", {ext: $("exta")}))
    p.o("sameEffect", op("same", {a: $("x1"), b: $("x2")}))
    p.o("value1IsField", op("same", {a: op("effect.value", {of: $("x1")}), b: op("hover.field", {ext: $("exta")})}))
    p.o("value2IsField", op("same", {a: op("effect.value", {of: $("x2")}), b: op("hover.field", {ext: $("exta")})}))
    p.do(op("view.dispatch", {view: V_, spec: rec({effects: lst([$("x1"), $("x2")])})})); p.adv()
    p.o("closedA", op("hover.active", {view: V_, ext: $("exta")})); p.o("keptB", op("hover.active", {view: V_, ext: $("extb")}))
    p.o("hostAfter", op("hover.host", {view: V_}))
  }})

async function main() {
  const errors: string[] = []
  const b = await openBrowser({crate: "ferrum-view", chunk: "tooltip"})
  const engines: Record<string, any> = {}
  const built: {item: string, behaviors: string[], input: any}[] = []
  const measureRun = async (platform: string, steps: any[], out: any) => {
    const r: any = await b.run(encode({steps, out, ...(platform != "linux" ? {platform} : {}), engine: engines[platform]}))
    if (!r || !("ok" in r)) throw new Error(`gen-fix-s2: measure failed: ${JSON.stringify(r)}`)
    return r.ok
  }
  for (const cs of cases) {
    if (ONLY && !cs.name.startsWith(ONLY)) continue
    const platform = cs.platform ?? "linux"
    if (!engines[platform]) engines[platform] = await b.stamp(platform as any)
    for (const v of cs.variants ?? [""]) {
      const p = new P()
      await cs.build(p, {...(v ? TEXT[v] : TEXT.ascii), measure: (steps, out) => measureRun(platform, steps, out)})
      for (const id of cs.behaviors) if (!ITEM[id]) errors.push(`${cs.name}: no behavior ${id}`)
      const input: any = {case: cs.name + (v ? "." + v : ""), note: cs.note, ...(platform != "linux" ? {platform} : {}), steps: p.steps, out: p.out}
      built.push({item: ITEM[cs.behaviors[0]], behaviors: cs.behaviors, input: encode({engine: engines[platform], ...input})})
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
