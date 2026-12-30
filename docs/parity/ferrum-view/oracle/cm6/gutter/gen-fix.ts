// S4 item 4 generator of chunk `gutter` (ferrum-view), the fixer's (docs/parity/ferrum-view/cards/spec-auditor.md
// "gutter, item 4"): the fixtures of the cases S4 item 3's verifiers ran and no fixture recorded
// (docs/parity/ferrum-view/raw/verify-drawn-2.jsonl:55, :57, :60, :67 and raw/verify-1/verify-contracts-4.jsonl:35, :56):
// a GutterMarker's sort before a side-0 range at the same position, the panel groups' rectangles and the editor root's
// height, the margins of a top group alone, the panel plugin removed by a reconfiguration, a domEventHandlers object
// whose handler is inherited, and lineMarkerChange across two gutters and across a change of the gutter set. It
// appends to docs/parity/ferrum-view/fixtures/gutter.jsonl after gen-s4.ts's F0216 (fixtureWriter(path, false), ids
// from F0217); oracle/cm6/order.json runs it after gen-s4.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/gutter/gen-fix.ts
// Each fixture is a program of interp.ts (its header documents every op), run in the page of tools/cm6/browser.ts
// (linux), each program in a fresh document and realm. Mouse points are data of the input, taken from the rectangles
// of cm6's own elements in runs of the same program that this generator does not record (`measure`); each such
// fixture's output repeats the rectangle it aimed at.
//
// Seed: 20261225 (rng of @harness/lib); the cases are fixed, no case draws from it. Count: the cases below, in order
// (10 fixtures).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: a domEventHandlers object with no own key; a showPanel input reconfigured to none;
//   single element / many: one top panel; two top panels and one bottom panel; two gutters;
//   equal and duplicate elements, the same object reused: the gutter configs kept by identity across a reconfiguration;
//   adjacent, overlapping, nested: a marker and a side-0 range at the same position;
//   boundaries: the editor root's height against the page's 600 x 400 slot; the event on line 2's element;
//   consumer and extreme values: none of the cases turns on a consumer value (fold's handlers are a plain object,
//     mirrors/cm6/language/src/fold.ts:439-453);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ascii and astral variants of each case whose output holds
//     positions of a document; the RangeSet case holds positions of no document;
//   100 times the typical size: not applicable (gen-s4.ts's G.viewport.huge holds the large document).
import {openBrowser} from "@harness/browser"
import {fixtureWriter} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/gutter.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 217
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "gutter") ITEM[r.id] = r.item_id }
const V = (...xs: string[]) => xs.map(x => "view." + x)

// --- program builders (as gen-s4.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => e.op == "map" ? {op: "let", value: e, as} : {...e, as}
const L = (as: string) => st(as, op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const rec = (o: any) => op("record", {of: o})
const take = (log = "log") => op("log.take", {of: $(log)})
const mount = (doc: any, extensions: any[], extra: any = {}, as = "v") => [st(as, op("view.mount", {doc, extensions, ...extra})), adv(100)]
const dispatch = (spec: any, view = "v") => op("view.dispatch", {view: $(view), spec})
const snap = (view = "v") => op("gutters.snap", {view: $(view)})
const MD = (id: string, cls?: string, log = "log") => op("marker.dom", {id, ...(cls ? {cls} : {}), log: $(log)})
const set = (...rs: any[][]) => op("markers.set", {of: rs})
const fnSet = (s: any) => op("fn.markers", {set: s})
const G = (config: any) => op("ext.gutter", {config: rec(config)})
const find = (selector: string, index?: number, view = "v") => op("dom.find", {view: $(view), selector, ...(index !== undefined ? {index} : {})})
const press = (x: number, y: number, type = "mousePressed") => op("input.mouse", {type, x, y, button: "left", clickCount: 1})
const v_ = (as = "v") => ({view: $(as)})

// --- documents: line i (1-based) of n lines joined by "\n", and the UTF-16 start of each line
type Variant = {name: string, line: (i: number) => string}
const VARIANTS: Record<string, Variant> = {
  ascii: {name: "ascii", line: i => "l" + i},
  astral: {name: "astral", line: i => "\u{1D400}" + i},
}
const docOf = (v: Variant, n: number) => {
  const lines = Array.from({length: n}, (_, i) => v.line(i + 1)), starts: number[] = []
  let pos = 0
  for (const l of lines) { starts.push(pos); pos += l.length + 1 }
  return {doc: lines.join("\n"), starts}
}

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "gutter"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let next = FIRST_ID
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-fix: unknown behavior " + x)
    const input = {steps, out, case: name, ...extra, engine}
    write(ITEM[behaviors[0]], behaviors, input, b.run(input), "F" + String(next++).padStart(4, "0"))
  }
  const measure = async (steps: any[], out: any) => {
    const r: any = await b.run({steps, out})
    if (!r || !("ok" in r)) throw new Error("gen-fix: measure failed: " + JSON.stringify(r))
    return r.ok
  }

  // F0217 G.markerSort: a GutterMarker that overrides no side (startSide -1) and a side-0 point range at position 3,
  // given side-0 first to RangeSet.of(ranges, true): the marker iterates first (raw/verify-drawn-2.jsonl:55)
  F(V("GutterMarker.B1"), "G.markerSort",
    [st("m", op("marker.plain")), st("s", set([3, op("range.side0", {id: "z"})], [3, $("m")])),
     st("props", op("marker.props", {of: $("m")})), st("it", op("markers.iter", {of: $("s")}))],
    {markerProps: $("props"), iterated: $("it")}, {note: "markers.iter names the plain marker by its elementClass \"\" and the side-0 range by its id \"z\""})

  // F0218 P.struct.rects: case P.struct's panels (two top, one bottom) on "a\nb": the group rectangles and the editor
  // root's rectangle, which its content sizes, not the page's 600 x 400 slot (raw/verify-1/verify-contracts-4.jsonl:35)
  F(V("PanelGroup.syncDOM.B2", "panelPlugin.provide.B1"), "P.struct.rects",
    [L("log"), st("cT1", op("panel.ctor", {name: "T1", log: $("log"), top: true})), st("cB1", op("panel.ctor", {name: "B1", log: $("log")})),
     st("cT2", op("panel.ctor", {name: "T2", log: $("log"), top: true})),
     ...mount("a\nb", [op("ext.showPanel", {ctor: $("cT1")}), op("ext.showPanel", {ctor: $("cB1")}), op("ext.showPanel", {ctor: $("cT2")})]),
     st("r", op("panels.rects", v_())), st("e", op("editor.rect", v_())), st("k", op("editor.kids", v_())), st("m", op("margins", v_())),
     st("h", op("view.contentHeight", v_()))],
    {rects: $("r"), editor: $("e"), editorKids: $("k"), margins: $("m"), contentHeight: $("h")})

  // F0219 P.onlyTop: one top panel on "a": coveredMargins gives top and elt the top group, no bottom
  // (raw/verify-drawn-2.jsonl:67)
  F(V("panelPlugin.provide.B1"), "P.onlyTop",
    [L("log"), st("cT1", op("panel.ctor", {name: "T1", log: $("log"), top: true})),
     ...mount("a", [op("ext.showPanel", {ctor: $("cT1")})]),
     st("m", op("margins", v_())), st("r", op("panels.rects", v_())), st("e", op("editor.rect", v_())), st("k", op("editor.kids", v_()))],
    {margins: $("m"), rects: $("r"), editor: $("e"), editorKids: $("k")})

  // F0220 P.removed: the only showPanel input, in a compartment, reconfigured to nothing: the plugin is destroyed
  // (destroy on the still-placed panel), the group container leaves the editor and the coveredMargins provider goes
  // (raw/verify-drawn-2.jsonl:60)
  F(V("panelPlugin.B1", "panelPlugin.destroy.B1", "PanelGroup.syncDOM.B1"), "P.removed",
    [L("log"), st("cT1", op("panel.ctor", {name: "T1", log: $("log"), top: true})), st("comp", op("compartment.make")),
     ...mount("a", [op("compartment.of", {comp: $("comp"), ext: op("ext.showPanel", {ctor: $("cT1")})})]),
     st("l0", take()), st("k0", op("editor.kids", v_())), st("m0", op("margins", v_())),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("list", {of: []})})})),
     st("l1", take()), st("k1", op("editor.kids", v_())), st("m1", op("margins", v_())), st("g1", op("getPanel", {view: $("v"), ctor: $("cT1")}))],
    {mounted: {log: $("l0"), editorKids: $("k0"), margins: $("m0")}, removed: {log: $("l1"), editorKids: $("k1"), margins: $("m1"), getPanel: $("g1")}})

  // F0221-F0222 G.handlers.inherited: domEventHandlers is an object with no own key whose prototype holds `mousedown`;
  // for...in (gutter.ts:343) still adds the listener: a press on line 2's element calls the handler and the event is
  // default-prevented (raw/verify-1/verify-contracts-4.jsonl:56)
  for (const vn of ["ascii", "astral"]) {
    const {doc, starts} = docOf(VARIANTS[vn], 3)
    const setup = [L("log"), L("hl"), L("ev"), op("page.listen", {log: $("ev"), type: "mousedown"}),
      ...mount(doc, [op("ext.theme", {spec: {".gh": {width: "30px"}}}), G({class: "gh", markers: fnSet(set([starts[1], MD("M")])),
        domEventHandlers: op("obj.inherit", {proto: rec({mousedown: op("fn.gutterHandler", {log: $("hl"), name: "down", returns: true})})})})])]
    const m = await measure([...setup, st("e", op("dom.rect", {of: find(".gh .cm-gutterElement")}))], {e: $("e")})
    const [x, y] = [Math.round(m.e.left + 2), Math.round((m.e.top + m.e.bottom) / 2)]
    F(V("SingleGutterView.constructor.B2"), "G.handlers.inherited." + vn,
      [...setup, st("e", op("dom.rect", {of: find(".gh .cm-gutterElement")})),
       press(x, y), press(x, y, "mouseReleased"), st("h", take("hl")), st("ev2", take("ev"))],
      {element: $("e"), calls: $("h"), events: $("ev2")},
      {variant: VARIANTS[vn].name, aim: "2 px right of the left edge of line 2's gutter element, at its vertical middle"})
  }

  // F0223-F0224 G.lmc.otherGutter: gutter A's lineMarkerChange answers selectionSet, gutter B counts its lineMarker
  // calls: a selection change re-asks B's lineMarker for every line, an effect-only update does not
  // (raw/verify-drawn-2.jsonl:57, case claim.lmc.selection)
  for (const vn of ["ascii", "astral"]) {
    const {doc, starts} = docOf(VARIANTS[vn], 3)
    F(V("GutterConfig.lineMarkerChange.B1", "SingleGutterView.update.B2"), "G.lmc.otherGutter." + vn,
      [L("lmcA"), L("callsB"),
       ...mount(doc, [G({class: "A", lineMarkerChange: op("fn.lineMarkerChange", {log: $("lmcA"), answer: "selectionSet"})}),
         G({class: "B", lineMarker: op("fn.lineMarker", {log: $("callsB"), result: "none"})})]),
       st("q0", take("lmcA")), st("c0", take("callsB")),
       dispatch({selection: {anchor: starts[1]}}), st("q1", take("lmcA")), st("c1", take("callsB")),
       dispatch(rec({effects: op("effect.unit")})), st("q2", take("lmcA")), st("c2", take("callsB"))],
      {initial: {lmcA: $("q0"), callsB: $("c0")}, selection: {lmcA: $("q1"), callsB: $("c1")}, effectOnly: {lmcA: $("q2"), callsB: $("c2")}},
      {variant: VARIANTS[vn].name})
  }

  // F0225-F0226 G.lmc.reconfigure: gutters A (lineMarkerChange answering false) and B kept while a gutter C is added by
  // reconfiguring a compartment: A's predicate is asked (gutter.ts:239) and B's lineMarker is re-asked for every line
  // although A answered false (raw/verify-drawn-2.jsonl:19 and :57, case claim.lmc.reconfigure)
  for (const vn of ["ascii", "astral"]) {
    const {doc} = docOf(VARIANTS[vn], 3)
    F(V("GutterConfig.lineMarkerChange.B1", "gutterView.updateGutters.B3"), "G.lmc.reconfigure." + vn,
      [L("lmcA"), L("callsB"), st("comp", op("compartment.make")),
       ...mount(doc, [G({class: "A", lineMarkerChange: op("fn.lineMarkerChange", {log: $("lmcA"), answer: false})}),
         G({class: "B", lineMarker: op("fn.lineMarker", {log: $("callsB"), result: "none"})}), op("compartment.of", {comp: $("comp"), ext: op("list", {of: []})})]),
       st("q0", take("lmcA")), st("c0", take("callsB")),
       dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: G({class: "C"})})})),
       st("q1", take("lmcA")), st("c1", take("callsB")), st("s", snap())],
      {initial: {lmcA: $("q0"), callsB: $("c0")}, reconfigured: {lmcA: $("q1"), callsB: $("c1"), snap: $("s")}},
      {variant: VARIANTS[vn].name})
  }

  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
