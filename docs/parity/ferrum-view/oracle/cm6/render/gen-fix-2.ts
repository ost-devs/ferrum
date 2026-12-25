// S4 item 4 generator of chunk `render` (ferrum-view), part 2's fixer (docs/parity/ferrum-view/cards/spec-auditor.md
// "render part 2, item 4"): the fixtures of the cases S4 item 3's verifier ran (raw/verify-drawn-4.jsonl) and no
// fixture recorded.
//   Fix.attrsBothElements (verify-drawn-4.jsonl:59, view.EditorView.updateAttrs.B4): EditorView.updateAttrs
//     (mirrors/cm6/view/src/editorview.ts:554-560) diffs the content element, then the editor element, both always:
//     one reconfigure changing both sets both; an invalid content name throws before the editor element is written; an
//     invalid editor name throws after the content element was written.
//   Fix.attrsCalls (verify-drawn-4.jsonl:60, view.EditorView.updateAttrs.B5): how often a function source of
//     contentAttributes is called by a mount and its measure, an update with no transaction, setState, and by a
//     dispatch, an update and a setState on a destroyed view (editorview.ts:264-267 and :360-363 return before
//     updateAttrs).
//   Fix.attrsFalsy (verify-drawn-4.jsonl:62, view.attrsFromFacet.B2): a function source returning undefined, false,
//     "" or 0 leaves the attributes as one returning null (editorview.ts:1287 `if (value)`); a plain object source is
//     read at each update (a mutation shows on the next dispatch) and never written (a frozen one works).
//   Fix.wrapperGhost (verify-drawn-4.jsonl:66, view.BlockWrapperSpec.attributes.B1): a block wrapper over 2-5 of
//     "a\nb\nc\nd" with style padding 3px, border-top 5px or border-bottom 4px: the viewport's line blocks, the
//     wrapper's top and bottom edges as WidgetRange parts of the blocks they join.
// It appends to docs/parity/ferrum-view/fixtures/render.jsonl after gen-fix.ts's F0969 (fixtureWriter(path, false),
// ids from F0970); oracle/cm6/order.json runs it after gen-fix.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/render/gen-fix-2.ts
// Each fixture is a program of interp.ts (its header documents every op; this generator adds view.update, obj.set,
// obj.freeze, view.lineBlocks and the falsy `returns` of ext.attrsFn), run in the page of tools/cm6/browser.ts (linux),
// each program in a fresh document and realm. A program mounting several views destroys each before the next.
//
// Seed: none: every case is fixed (no draw from rng). Variants: Fix.wrapperGhost "ascii" and "astral" (the astral
// document puts a first line holding U+1D400 before "a\nb\nc\nd", moving every position by 3). Count: printed at the
// end of the run (1 + 1 + 1 + 3 styles times 2 variants).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an update with no transaction (view.update([])); a source returning "" ;
//   single element / many: one or two sources per facet; one wrapper;
//   equal and duplicate elements: the same function source in the state of the mount and of setState;
//   adjacent, overlapping, nested: the wrapper's top edge adjacent to line 1's block, its bottom edge to line 4's;
//   boundaries: the falsy values of JavaScript (undefined, false, "", 0, null); a destroyed view;
//   consumer and extreme values: none of the cases turns on a consumer value (no mirrored package passes a function
//     source returning a falsy value other than an object: language and autocomplete return objects);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ascii and astral variants of Fix.wrapperGhost, whose results
//     are positions; the attribute cases return no position (their documents are fixed ASCII text); the line breaks are
//     crossed by gen-2.ts (TB.lineBreaks.*), which no code these cases reach turns on;
//   100 times the typical size: not applicable (attributes are per view; one wrapper's edges are two blocks).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"

const FIXTURES = "docs/parity/ferrum-view/fixtures/render.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 970
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "render") ITEM[r.id] = r.item_id }

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const adv = (ms = 100) => op("clock.advance", {ms})
const take = (log: string) => op("log.take", {of: $(log)})
const rec = (o: any) => op("record", {of: o})
const A = "\u{1D400}"
const pre = (v: string) => v == "astral" ? A + "\n" : ""
const sh = (v: string) => (n: number) => v == "astral" ? n + 3 : n
const mount = (as: string, doc: any, extensions: any[] = []) => [st(as, op("view.mount", {doc, extensions})), adv()]
const dispatch = (view: string, spec: any) => op("view.dispatch", {view: $(view), spec})
const reconf = (comp: string, facet: string, value: any) => op("effect.reconfigure", {comp: $(comp), ext: op("ext.facet", {facet, value})})
const attrs = (view: string, which: string) => op("view.attrs", {view: $(view), which})

type Case = {name: string, behaviors: string[], variants?: string[], steps: (v: string) => any[]}
export const cases: Case[] = []
const C = (c: Case) => cases.push(c)
const HIDDEN = ["v", "w", "c", "e", "c2", "e2", "log", "ext", "src", "mut"]
export const outOf = (steps: any[]) => Object.fromEntries(steps.filter(s => s && s.as && !HIDDEN.includes(s.as)).map(s => [s.as, $(s.as)]))

// ---- editorview.ts:554-560: changedContent is computed first, then changedEditor, and `||` is applied to the two
// results, so both run; a throw from the content's write leaves the editor element unwritten
C({name: "Fix.attrsBothElements", behaviors: ["view.EditorView.updateAttrs.B4"], steps: () => [
  st("c", op("compartment.make")), st("e", op("compartment.make")),
  ...mount("v", "abc", [op("compartment.of", {comp: $("c"), ext: []}), op("compartment.of", {comp: $("e"), ext: []})]),
  dispatch("v", rec({effects: op("list", {of: [reconf("c", "contentAttributes", {"data-c": "1"}), reconf("e", "editorAttributes", {"data-e": "1"})]})})),
  st("bothContent", attrs("v", "content")), st("bothEditor", attrs("v", "editor")),
  st("contentThrows", op("capture", {do: dispatch("v", rec({effects: op("list", {of: [reconf("c", "contentAttributes", {"a b": "1"}), reconf("e", "editorAttributes", {"data-e": "2"})]})}))})),
  st("editorAfterContentThrow", attrs("v", "editor")),
  op("view.destroy", {view: $("v")}),
  st("c2", op("compartment.make")), st("e2", op("compartment.make")),
  ...mount("w", "abc", [op("compartment.of", {comp: $("c2"), ext: []}), op("compartment.of", {comp: $("e2"), ext: []})]),
  st("editorThrows", op("capture", {do: dispatch("w", rec({effects: op("list", {of: [reconf("c2", "contentAttributes", {"data-c": "2"}), reconf("e2", "editorAttributes", {"a b": "1"})]})}))})),
  st("contentAfterEditorThrow", attrs("w", "content")),
  st("editorAfterEditorThrow", attrs("w", "editor")),
  op("view.destroy", {view: $("w")}),
]})

// ---- editorview.ts:216 (constructor), :329 (update), :379 (setState), :477 (measure); :264-267 and :360-363 (a
// destroyed view's update and setState return before updateAttrs)
C({name: "Fix.attrsCalls", behaviors: ["view.EditorView.updateAttrs.B5"], steps: () => [
  st("log", op("list", {of: []})),
  st("ext", op("ext.attrsFn", {facet: "contentAttributes", log: $("log"), name: "fn", returns: "null"})),
  ...mount("v", "abc", [$("ext")]),
  st("mountCalls", take("log")),
  op("view.update", {view: $("v")}),
  st("emptyUpdateCalls", take("log")),
  op("view.setState", {view: $("v"), state: op("state.create", {doc: "xyz", extensions: [$("ext")]})}),
  st("setStateCalls", take("log")),
  adv(),
  st("measureAfterSetStateCalls", take("log")),
  op("view.destroy", {view: $("v")}),
  st("destroyCalls", take("log")),
  dispatch("v", {selection: {anchor: 1}}),
  st("destroyedDispatchCalls", take("log")),
  op("view.update", {view: $("v")}),
  st("destroyedUpdateCalls", take("log")),
  op("view.setState", {view: $("v"), state: op("state.create", {doc: "abc", extensions: [$("ext")]})}),
  st("destroyedSetStateCalls", take("log")),
  adv(),
  st("destroyedClockCalls", take("log")),
]})

// ---- editorview.ts:1286-1287: value = source(view) for a function, the source itself otherwise; `if (value)` skips
// every falsy value; combineAttrs (attributes.ts:3-12) writes into the base, never into the source
C({name: "Fix.attrsFalsy", behaviors: ["view.attrsFromFacet.B2"], steps: () => [
  st("log", op("list", {of: []})),
  ...["null", "undefined", "false", "empty", "zero"].flatMap(r => [
    ...mount("v", "abc", [op("ext.attrsFn", {facet: "contentAttributes", log: $("log"), name: r, returns: r})]),
    st(`${r}Model`, op("view.attrsModel", {view: $("v")})),
    st(`${r}Content`, attrs("v", "content")),
    st(`${r}Calls`, take("log")),
    op("view.destroy", {view: $("v")}),
  ]),
  st("src", op("obj.freeze", {of: rec({"data-f": "1"})})),
  st("mut", rec({"data-m": "1"})),
  ...mount("v", "abc", [op("ext.facet", {facet: "contentAttributes", value: $("src")}), op("ext.facet", {facet: "contentAttributes", value: $("mut")})]),
  st("plainFirst", attrs("v", "content")),
  op("obj.set", {of: $("mut"), key: "data-m", value: "2"}),
  dispatch("v", {selection: {anchor: 1}}),
  st("plainAfterMutation", attrs("v", "content")),
  st("frozenSource", op("attrs.shape", {of: $("src")})),
  st("mutableSource", op("attrs.shape", {of: $("mut")})),
  op("view.destroy", {view: $("v")}),
]})

// ---- tile.ts:270 (the wrapper's attributes on its element); the browser lays out the wrapper's padding and borders,
// which the measure turns into WidgetRange parts of the blocks next to the wrapper's edges (heights' concern)
for (const [key, style] of [["padding3", "padding: 3px"], ["borderTop5", "border-top: 5px solid red"], ["borderBottom4", "border-bottom: 4px solid red"]])
  C({name: `Fix.wrapperGhost.${key}`, variants: ["ascii", "astral"], behaviors: ["view.BlockWrapperSpec.attributes.B1"], steps: v => {
    const p = sh(v)
    const set = op("wrapper.set", {of: [op("wrapper.range", {of: op("wrapper.create", {spec: {tagName: "div", attributes: {style}}}), from: p(2), to: p(5)})]})
    return [
      ...mount("v", pre(v) + "a\nb\nc\nd", [op("ext.facet", {facet: "blockWrappers", value: set})]), adv(),
      st("wrapperAttrs", op("dom.attrs", {of: op("view.find", {view: $("v"), selector: "div:not(.cm-line)"})})),
      st("blocks", op("view.lineBlocks", {view: $("v")})),
    ]
  }})

export function inputs() {
  const built: {behaviors: string[], input: any}[] = []
  for (const c of cases) for (const v of c.variants ?? [""]) {
    const steps = c.steps(v)
    const input: any = {case: c.name, ...(v ? {variant: v} : {}), steps, out: outOf(steps)}
    built.push({behaviors: c.behaviors, input})
  }
  return built
}

async function main() {
  const built = inputs()
  for (const f of built) for (const x of f.behaviors) if (!(x in ITEM)) throw new Error("gen-fix-2: unknown behavior " + x)
  const b = await openBrowser({crate: "ferrum-view", chunk: "render"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  built.forEach((f, n) => {
    const input = {...f.input, engine}
    write(ITEM[f.behaviors[0]], f.behaviors, input, b.run(encode(input), 60000), "F" + String(FIRST_ID + n).padStart(4, "0"))
  })
  await b.close()
  console.log(`render gen-fix-2: ${built.length} fixtures, F${String(FIRST_ID).padStart(4, "0")} to F${String(FIRST_ID + built.length - 1).padStart(4, "0")}`)
}
if (process.argv[1] && fileURLToPath(import.meta.url) == process.argv[1]) main().catch(e => { console.error(e); process.exit(1) })
