// What cm6 does when an application's function calls back into the view, or throws. Writes matrix.jsonl beside this
// file (docs/parity/ferrum-view/plan.md, "Beside the fixtures"); design.md 11.2's tests "Re-entry" and "A panic in
// each of those functions" read it. No fixture: nothing replays it, and spec_check does not see it.
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/reentry/gen.ts
//   ... gen.ts --draft [regex of kinds]    the same to .scratch/reentry-draft.jsonl, pairs not reached allowed
//   python3 tools/oracle_patch.py ferrum-view run reentry --patch docs/parity/ferrum-view/oracle/ferrum-page/cm6.patch docs/parity/ferrum-view/oracle/reentry/gen.ts --ferrum
//       cm6 as Ferrum is (design.md 4.7): writes ferrum.jsonl, the "pair" and "throw" rows that differ from
//       matrix.jsonl's, whole, and prints them; it fails without a patched copy of cm6 (REPLAY_HARNESS), or if a kind,
//       a member or an act is not matrix.jsonl's. Where a row is in both files, ferrum.jsonl's is what Ferrum gives.
// It prints the kinds, the members, the pairs with no row (0, else it writes nothing and fails) and the pairs whose
// call gives an error, by message. interp.ts beside it holds the code of every kind (`KINDS`), member (`MEMBERS`) and
// act (`ACTS`); its ops are in its header. No random draw: every kind meets every member.
//
// The program of a pair, in a document and a realm of its own (tools/cm6/browser.ts), on linux. An editor is mounted
// in the page's slot with the document "one two\nthree four\nfive six\nseven", the cursor at 2, no theme, an
// exception sink, a plugin `probe` and the kind's extension (unless `mounted` is false: then the trigger adds it). It
// rests 100 ms, the kind's `before` runs, and the function is armed: at its next call, once, it calls the member.
// Then the kind's `trigger` runs, a turn of the browser's tasks passes (promises settle), then one frame (16 ms), and
// the row is read. So the function always runs in a view that was mounted and at rest, never inside `new EditorView`;
// and a function that its own call makes run again does its usual work the second time. The call's error is caught in
// the function, which goes on with its usual work and gives its usual result.
// A kind has one trigger, so its rows show one of the moments cm6 calls it at (EditorView^focusChangeEffect has two
// kinds: a timer after the focus event, and an update that comes before that timer). At another moment a call may be refused
// where the row shows it answered, or the reverse: what refuses is the view's update state then
// (mirrors/cm6/view/src/editorview.ts:254, :358, :586).
//
// Positions are UTF-16 units, as in the fixtures; every text is ASCII, so each is also a byte offset. Coordinates are
// CSS pixels of the window. {"js_undefined": true} is undefined. One JSON object to a line, `row` saying which:
// - "act": `act`, the name a `trigger` uses, and what it `does`: a `call` of the view with its `args`, a `function`
//   of the package, or an `event` dispatched (untrusted) on the content. "kind" stands for the kind's extension, made
//   anew, or its function.
// - "kind": `kind`, cm6's name; `design`, the section of design.md that gives its Rust form; `mounted`; `before` and
//   `trigger`, lists of steps: {op: "do", act}, {op: "frame", ms} (the clock moves on, with its timers and frames),
//   and the trusted input of tools/cm6/page.ts (`input.key`, `input.text`, `input.mouse`); `calls`, whether the
//   function calls the member "first" and then does its usual work, or "last" (the two dispatch functions, which
//   first update the view); `positions`: 0 where the document is empty when the function runs, so that every position
//   of a member's arguments is 0.
// - "member": `item_id` and `member`, the row of raw/inventory.jsonl (`EditorView.` left out); `args`, null for a
//   getter. {cursor: n} is EditorSelection.cursor(n), {line: n} the state's line n, `update`'s argument a transaction
//   the view's current state makes, `read` and `write` functions that add their name to `measured`. The member
//   `requestMeasure config MeasureRequest.key` is two `calls` with one key.
// - "pair": `gives`, what the call gave inside the function: {ok: value} or {error: {name, message}}; `measured`, the
//   functions of the call's own measure request that ran, with what `write` received; `receivers`, who received an
//   error, in order (below); `after`, the view after the frame.
// - "throw": the function throws Error("thrown by the application") once. `receivers`, who received an error by the
//   end of the trigger and the turn; `receiversWithNoSink`, the same in a second program without the exception sink;
//   `left`, the view then; `change` and `frame`, who received an error of the change {from: 0, insert: "a"}
//   dispatched after it, and of a frame after that; `after`, the view at the end.
// A view is `doc`, `selection` (each range [anchor, head]), `main`, and `drawn`: the text of each drawn line, a
// widget's own text in it ("[w]"), null once the editor has left the page (`destroy`). A receiver is `by`: "the
// caller" (the act that ran threw it), "the sink", "the console" (`context`, console.error's first argument), "the
// page" (`from`: "a frame", "a timer", "a promise", or "an event or a microtask"), with the error's `name` and
// `message`.
//
// The members are the rows of raw/inventory.jsonl under `EditorView.` not disposed DROP, 45 of them. The kinds, 90:
//   ViewPlugin^define create; PluginValue.update; PluginValue.docViewUpdate; PluginValue.destroy;
//   PluginSpec.eventHandlers; PluginSpec.eventObservers; PluginSpec.provide; PluginSpec.decorations;
//   EditorView^domEventHandlers; EditorView^domEventObservers; EditorView^inputHandler;
//   EditorView^clipboardInputFilter; EditorView^clipboardOutputFilter; EditorView^scrollHandler;
//   EditorView^focusChangeEffect; EditorView^focusChangeEffect, asked by an update; EditorView^exceptionSink;
//   EditorView^updateListener;
//   EditorView^mouseSelectionStyle; MouseSelectionStyle.get; MouseSelectionStyle.update;
//   EditorView^dragMovesSelection; EditorView^clickAddsSelectionRange; EditorView^decorations;
//   EditorView^outerDecorations; EditorView^atomicRanges; EditorView^bidiIsolatedRanges; EditorView^blockWrappers;
//   EditorView^scrollMargins; EditorView^contentAttributes; EditorView^editorAttributes;
//   EditorViewConfig.dispatchTransactions; EditorViewConfig.dispatch; KeyBinding.run; KeyBinding.shift;
//   KeyBinding.any; requestMeasure config MeasureRequest.read; requestMeasure config MeasureRequest.write;
//   WidgetType.toDOM; WidgetType.eq; WidgetType.updateDOM; WidgetType.estimatedHeight; WidgetType.lineBreaks;
//   WidgetType.ignoreEvent; WidgetType.coordsAt; WidgetType.destroy; MatchDecorator.constructor config decorate;
//   MatchDecorator.constructor config decoration; SpecialCharConfig.render; placeholder content; rectangularSelection
//   config eventFilter; LayerConfig.update; LayerConfig.markers; LayerConfig.mount; LayerConfig.destroy;
//   LayerMarker.eq; LayerMarker.draw; LayerMarker.update; Tooltip.create; TooltipView.mount; TooltipView.update;
//   TooltipView.destroy; TooltipView.positioned; TooltipView.getCoords; tooltips config tooltipSpace;
//   HoverTooltipSource; HoverTooltipSource, asynchronous; activateHover config until; hoverTooltip config hideOn;
//   PanelConstructor; Panel.mount; Panel.update; Panel.destroy; DialogConfig.content; showDialog result;
//   GutterConfig.markers; GutterConfig.lineMarker; GutterConfig.widgetMarker; GutterConfig.lineMarkerChange;
//   GutterConfig.initialSpacer; GutterConfig.updateSpacer; GutterConfig.domEventHandlers;
//   LineNumberConfig.formatNumber; LineNumberConfig.domEventHandlers; lineNumberWidgetMarker; gutterWidgetClass;
//   GutterMarker.eq; GutterMarker.toDOM; GutterMarker.destroy; addEventListener on an element.
//
// Left out: a function given to the state package (a field's `create` and `update`, a filter), which design.md 9.3
// and 9.4 do not list and which receives no view; the containers of `panels()`, elements in cm6 and functions only in
// Ferrum (9.4).
import {readFileSync, writeFileSync} from "node:fs"
import {dirname, join, resolve} from "node:path"
import {fileURLToPath} from "node:url"
import {openBrowser} from "@harness/browser"

const HERE = dirname(fileURLToPath(import.meta.url)), VIEW = resolve(HERE, "..", "..")
process.env.REPLAY_ORACLE = join(HERE, "..")  // the interpreter of the chunk `reentry` is interp.ts beside this file
const $ = (n: string) => ({$: n}), op = (o: string, a: any = {}) => ({op: o, ...a})
/** A turn of the browser's own tasks (promises, its events), with no effect: the window's size set to what it is. */
const TURN = op("page.resize", {width: 800, height: 600})

async function main() {
  const harness = process.env.REPLAY_HARNESS, ferrum = process.argv.includes("--ferrum")
  if (ferrum != !!harness && !process.argv.includes("--draft")) throw new Error("--ferrum runs under a patch (oracle_patch.py run ... --patch), and matrix.jsonl is written without one")
  const b = await openBrowser({crate: "ferrum-view", chunk: "reentry", ...(harness ? {harness, deep: true} : {})})
  const go = async (steps: any[], out: any, name: string): Promise<any> => {
    const r: any = await b.run({steps, out}, 30000)
    if (!r.ok) throw new Error(`${name}: ${JSON.stringify(r)}`)
    return r.ok
  }
  try {
    const {kinds, members, acts} = await go([op("kinds", {as: "k"}), op("members", {as: "m"}), op("acts", {as: "a"})], {kinds: $("k"), members: $("m"), acts: $("a")}, "tables")
    // the header names every kind
    const head = readFileSync(fileURLToPath(import.meta.url), "utf8").split("\nimport ")[0].replace(/\n\/\/ */g, " ")
    for (const k of kinds) if (!head.includes(k.kind)) throw new Error("the header does not name the kind " + k.kind)
    if (!head.includes(`The kinds, ${kinds.length}:`)) throw new Error(`the header does not say ${kinds.length} kinds`)
    // the members in scope: every row of raw/inventory.jsonl under `EditorView.` not disposed DROP
    const inventory = readFileSync(join(VIEW, "raw", "inventory.jsonl"), "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l))
      .filter(r => r.item.startsWith("EditorView.") && r.disposition != "DROP").map(r => ({item_id: r.id, member: r.item.slice("EditorView.".length)}))
    const only = process.argv[process.argv.indexOf("--draft") + 1]
    if (process.argv.includes("--draft") && only) kinds.splice(0, kinds.length, ...kinds.filter((k: any) => new RegExp(only).test(k.kind)))
    const args = new Map<string, any>(members.map((m: any) => [m.member, m])), scope = inventory.filter(m => args.has(m.member))
    const missing = inventory.filter(m => !args.has(m.member)).map(m => m.member), extra = [...args.keys()].filter(m => !inventory.some(r => r.member == m))
    if (missing.length || extra.length) throw new Error(`members without a call: ${missing}; calls of no member: ${extra}`)
    const rows: any[] = [
      ...acts.map((a: any) => ({row: "act", ...a})),
      ...kinds.map((k: any) => ({row: "kind", ...k})),
      ...scope.map(m => ({row: "member", ...m, ...args.get(m.member)}))]
    const start = (k: any, sink: boolean) => [op("mount", {kind: k.kind, sink}), op("frame", {ms: 100}), ...k.before]
    const unreached: string[] = [], jobs: Promise<any>[] = []
    for (const k of kinds) for (const m of scope) jobs.push(go([...start(k, true), op("arm", {member: m.member}), ...k.trigger, TURN, op("frame", {ms: 16}), op("answer", {as: "a"}), op("snapshot", {as: "s"})],
      {a: $("a"), s: $("s")}, `${k.kind} x ${m.member}`).then(({a, s}) => {
        if (a.result?.js_undefined) unreached.push(`${k.kind} x ${m.member}`)
        return {row: "pair", kind: k.kind, member: m.member, gives: a.result, measured: a.measured, receivers: a.receivers, after: s}
      }))
    rows.push(...await Promise.all(jobs))
    const throwing = (k: any, sink: boolean) => go([...start(k, sink), op("arm", {member: "throw"}), ...k.trigger, TURN, op("answer", {as: "a"}), op("snapshot", {as: "s"}),
      op("do", {act: "change"}), op("answer", {as: "a1"}), op("frame", {ms: 16}), op("answer", {as: "a2"}), op("snapshot", {as: "s2"})],
      {a: $("a"), s: $("s"), a1: $("a1"), a2: $("a2"), s2: $("s2")}, `${k.kind} throws`)
    rows.push(...await Promise.all(kinds.map(async (k: any) => {
      const r = await throwing(k, true), n = await throwing(k, false), since = (x: any, y: any) => y.receivers.slice(x.receivers.length)
      if (r.a.result?.js_undefined) unreached.push(`${k.kind} throws`)
      return {row: "throw", kind: k.kind, receivers: r.a.receivers, receiversWithNoSink: n.a.receivers, left: r.s, change: since(r.a, r.a1), frame: since(r.a1, r.a2), after: r.s2}
    })))
    const pairs = rows.filter(r => r.row == "pair").length
    console.log(`${kinds.length} kinds, ${scope.length} members, ${pairs} pairs; pairs with no row: ${kinds.length * scope.length - pairs + unreached.length}`)
    if (unreached.length) { console.log("not reached:\n" + unreached.join("\n")); if (!process.argv.includes("--draft")) process.exitCode = 1 }
    const by = new Map<string, string[]>()
    for (const r of rows) if (r.row == "pair" && r.gives?.error) { const m = `${r.gives.error.name}: ${r.gives.error.message}`; by.set(m, [...(by.get(m) ?? []), `${r.kind} x ${r.member}`]) }
    for (const [m, l] of by) console.log(`${l.length} pairs give ${m}`)
    if (ferrum) {
      const key = (r: any) => r.row == "act" ? r.act : r.row == "member" ? r.member : r.kind + " x " + (r.member ?? "throw")
      const cm6 = new Map(readFileSync(join(HERE, "matrix.jsonl"), "utf8").split("\n").filter(Boolean).map(l => { const r = JSON.parse(l); return [r.row + " " + key(r), l] }))
      const differ = rows.filter(r => cm6.get(r.row + " " + key(r)) != JSON.stringify(r))
      const table = differ.filter(r => r.row != "pair" && r.row != "throw").map(key)
      if (table.length || cm6.size != rows.length) throw new Error(`matrix.jsonl is of another program (${cm6.size} rows, here ${rows.length}; ${table}): run gen.ts plain first`)
      for (const r of differ) console.log("differs: " + key(r))
      if (!unreached.length) writeFileSync(join(HERE, "ferrum.jsonl"), differ.map(r => JSON.stringify(r) + "\n").join(""))
    } else if (!unreached.length || process.argv.includes("--draft")) writeFileSync(process.argv.includes("--draft") ? join(HERE, "..", "..", "..", "..", "..", ".scratch", "reentry-draft.jsonl") : join(HERE, "matrix.jsonl"), rows.map(r => JSON.stringify(r)).join("\n") + "\n")
  } finally { await b.close() }
}
main().catch(e => { console.error(e); process.exit(1) })
