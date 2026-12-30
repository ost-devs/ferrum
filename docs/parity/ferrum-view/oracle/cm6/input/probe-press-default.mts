// Probe of chunk `input` (ferrum-view), run "input fix", item 4 (view.handlers.mousedown.B8): what each press that cm6's
// handlers leave unprevented does to the selection, beside what the rule of docs/parity/ferrum-view/design.md §4.5 gives.
// Every fixture of docs/parity/ferrum-view/fixtures/input.jsonl that presses the mouse (input.mouse mousePressed, a
// trusted press; event.fire of a mousedown at the element under a point, an untrusted one, which has no default action)
// runs again with reads added around each press: before it, the selection, the ranges of the platform's selection
// (page.domRanges), the position posAtCoords gives for the press's point, the selection origin and its time; after it,
// whether the default was prevented and the transactions the press gave (a log of its own, ext.trLog).
// The rule as this file computes it, for an unprevented press: nothing for a single click of the primary button while the
// platform shows a non-empty main selection (the press then lies on it: else cm6 prevents it); else a cursor at the
// position, or with Shift a range to it from 0 when the platform shows no selection ("anchor" when it shows one: not
// computed); nothing when that is the main selection already; the user event the origin set less than 50 ms before,
// else "select" (for the middle and the secondary button the press itself sets the origin: "select.pointer").
// One line per unprevented press, "same" or "DIFFER" of the last transaction the press gave, then the counts.
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/probe-press-default.mts
import {openBrowser} from "@harness/browser"
import {readFileSync} from "node:fs"
const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
const $ = (name: string) => ({$: name}), V = $("v")
const trusted = (s: any) => s && s.op == "input.mouse" && s.type == "mousePressed"
const untrusted = (s: any) => s && s.op == "event.fire" && s.type == "mousedown" && s.target == "underPoint"
/** The steps with the reads around each press, at any depth. */
const around = (x: any): any => {
  if (Array.isArray(x)) return x.flatMap(s => {
    if (!trusted(s) && !untrusted(s)) return [around(s)]
    const t = trusted(s), init = s.init?.of ?? s.init ?? {}, m = s.modifiers ?? 0
    const point = t ? {op: "let", value: {clientX: s.x, clientY: s.y}} : s.at ?? {op: "let", value: {clientX: init.clientX, clientY: init.clientY}}
    const about = {trusted: t, button: t ? ["left", "middle", "right"].indexOf(s.button ?? "left") : init.button ?? 0, clicks: t ? s.clickCount ?? 1 : init.detail ?? 0,
      shift: t ? !!(m & 8) : !!init.shiftKey}
    const pd = s.as ?? "_pd"
    return [
      {op: "record", of: {about: {op: "let", value: about}, before: {op: "view.selectionFull", view: V}, shown: {op: "page.domRanges"},
        pos: {op: "view.posAtCoords", view: V, precise: false, point}, origin: {op: "input.read", view: V, fields: ["lastSelectionOrigin", "lastSelectionTime"]},
        now: {op: "clock.now"}, log: {op: "copy", of: $("_L")}}, as: "_b"},
      ...(t ? [{op: "page.watchDefault", type: "mousedown", as: "_w"}, s] : [{...s, as: pd}]),
      {op: "array.push", of: $("_R"), value: {op: "record", of: {b: $("_b"), prevented: t ? $("_w") : $(pd), log: {op: "copy", of: $("_L")}}}},
    ]
  })
  if (x && typeof x == "object") {
    const o = Object.fromEntries(Object.entries(x).map(([k, v]) => [k, around(v)])) as any
    if (o.op == "view.create" && o.as == "v") o.extensions = [...(o.extensions ?? []), {op: "ext.trLog", log: $("_L"), show: ["sel", "userEvent"]}]
    return o
  }
  return x
}
const count = {trusted: [0, 0, 0], untrusted: [0, 0, 0]}, lines: string[] = []
const rows = readFileSync("docs/parity/ferrum-view/fixtures/input.jsonl", "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l))
  .filter(d => d.input.steps && (JSON.stringify(d.input.steps).includes('"mousePressed"') || JSON.stringify(d.input.steps).includes('"mousedown"')))
await Promise.all(rows.map(async (d, at) => {
  const {engine, platform} = d.input, text: string[] = []
  const list = (as: string) => ({op: "list", of: [], as})
  const r: any = await b.run({steps: [list("_L"), list("_R"), ...around(d.input.steps)], out: $("_R"), engine, ...(platform ? {platform} : {})} as any, 60000)
  if (!r.ok) { lines[at] = `FAILED ${d.id} ${d.input.case}: ${JSON.stringify(r).slice(0, 300)}`; return }
  for (const {b: q, prevented, log} of r.ok) {
    const a = q.about, c = count[a.trusted ? "trusted" : "untrusted"], given = log.slice(q.log.length), main = q.before.ranges[q.before.main]
    c[0]++
    if (a.trusted ? prevented[0] !== false : prevented !== false) continue
    c[1]++
    const onShown = a.button == 0 && a.clicks == 1 && q.shown > 0 && main.anchor != main.head
    const anchor = a.shift ? (q.shown ? "anchor" : 0) : q.pos
    const event = a.button == 0 ? (q.origin.lastSelectionTime > q.now - 50 ? q.origin.lastSelectionOrigin : "select") : "select.pointer"
    const rule = onShown || anchor === main.anchor && q.pos === main.head ? "none" : `${anchor}..${q.pos} ${event}`
    const last = given[given.length - 1], got = last?.sel ? `${last.sel.ranges[0].anchor}..${last.sel.ranges[0].head} ${last.userEvent}` : "none"
    if (rule == got) c[2]++
    text.push(`${rule == got ? "same  " : "DIFFER"} ${d.id} ${d.input.case} ${d.input.variant ?? ""}: ${a.trusted ? "trusted" : "untrusted"} button ${a.button} x${a.clicks}${a.shift ? " shift" : ""}, shown ${q.shown}, main ${main.anchor}..${main.head}${q.before.ranges.length > 1 ? " of " + q.before.ranges.length : ""} | rule ${rule} | given ${got}${given.length > 1 ? " after " + (given.length - 1) + " more" : ""}`)
  }
  lines[at] = text.join("\n")
}))
console.log(lines.filter(Boolean).join("\n"))
for (const k of ["trusted", "untrusted"] as const) console.log(`${k}: ${count[k][0]} presses, ${count[k][1]} unprevented, ${count[k][2]} as the rule gives`)
await b.close()
